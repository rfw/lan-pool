use axum::{
    extract::{Query, State},
    http::{header, StatusCode, Uri},
    response::IntoResponse, // 删掉这里的 Response
    routing::get,
    Json,
    Router,
};
use serde::{Deserialize, Serialize};
use std::time::Duration;
use std::{net::SocketAddr, path::PathBuf, sync::Arc};
use tokio::sync::{broadcast, Mutex};
use tower_http::services::ServeDir;

// --- 静态资源嵌入 ---
#[derive(rust_embed::RustEmbed)]
#[folder = "../dist/"]
struct Asset;

// --- 数据结构 ---
#[derive(Serialize)]
pub struct FileInfo {
    name: String,
    is_dir: bool,
    size: String,
}

#[derive(Deserialize)]
struct ListParams {
    path: Option<String>,
}

// --- 状态管理封装 ---
pub struct ShareManager {
    // 存储停止信号的发送端
    pub shutdown_tx: Mutex<Option<broadcast::Sender<()>>>,
}

impl ShareManager {
    pub fn new() -> Self {
        Self {
            shutdown_tx: Mutex::new(None),
        }
    }
}

struct AppState {
    base_path: PathBuf,
}

// --- 核心业务函数 ---
pub async fn start(state: &Arc<ShareManager>, path: String, port: u16) -> Result<String, String> {
    // --- 1. 优雅关闭旧服务逻辑 ---
    {
        let mut tx_guard = state.shutdown_tx.lock().await;
        if tx_guard.is_some() {
            log::info!("检测到旧服务，正在重启...");
            // 触发关闭信号
            if let Some(tx) = tx_guard.as_ref() {
                // 忽略发送错误（如果没有接收者也无所谓）
                let _ = tx.send(());
            }
            // 清空旧的 Sender，标记为已停止
            *tx_guard = None;

            // 注意：这里不需要显式调用 stop(state)，因为我们在上面通过 send 信号
            // 并清空 guard 已经完成了逻辑上的“停止”。
            // 如果你的 stop() 函数里还有清理数据库等逻辑，请保留调用，但要小心死锁。
        }
    } // 锁在这里自动释放，非常重要！

    // --- 2. 准备新服务的状态 ---
    let (tx, rx) = broadcast::channel(1);

    // 重新获取锁并保存新的 Sender
    {
        let mut tx_guard = state.shutdown_tx.lock().await;
        *tx_guard = Some(tx);
    }

    let base_path = PathBuf::from(&path);
    let shared_state = Arc::new(AppState {
        base_path: base_path.clone(),
    });

    let app = Router::new()
        .route("/api/list", get(list_files)) // 假设 list_files 已定义
        .nest_service("/files", ServeDir::new(base_path))
        .fallback(static_handler) // 假设 static_handler 已定义
        .with_state(shared_state);

    // --- 3. 获取 IP ---
    let my_local_ip = local_ip_address::local_ip().map_err(|_| "ERR_GET_LOCAL_IP_FAILED")?;

    let addr = SocketAddr::from(([0, 0, 0, 0], port));

    // --- 4. 端口绑定重试机制 ---
    let mut retry_count = 0; // ✅ 移动到 loop 外部
    const MAX_RETRIES: i32 = 5;

    let listener = loop {
        match tokio::net::TcpListener::bind(addr).await {
            Ok(l) => break l,
            Err(e) => {
                if e.kind() == std::io::ErrorKind::AddrInUse {
                    if retry_count < MAX_RETRIES {
                        log::warn!(
                            "端口 {} 被占用，正在重试 ({}/{})",
                            port,
                            retry_count + 1,
                            MAX_RETRIES
                        );
                        tokio::time::sleep(Duration::from_millis(100)).await;
                        retry_count += 1; // 现在这里的自增在下次循环时会生效
                        continue;
                    }
                    return Err("ERR_PORT_ALREADY_IN_USE".to_string());
                } else {
                    return Err("ERR_TCP_BIND_FAILED".to_string());
                }
            }
        }
    };

    // --- 5. 启动服务 (消除 unwrap panic) ---
    tauri::async_runtime::spawn(async move {
        log::info!("Axum 服务已启动在: {}", addr);

        // 创建一个 graceful shutdown 信号处理器
        let shutdown_signal = async move {
            let mut rx = rx;
            let _ = rx.recv().await;
            log::info!("接收到停止信号，Axum 服务正在停止...");
        };

        // 运行服务，并处理可能的运行时错误
        if let Err(e) = axum::serve(listener, app)
            .with_graceful_shutdown(shutdown_signal)
            .await
        {
            // 这里使用 log::error 而不是 panic/unwrap
            // 这样即使服务崩了，Tauri 主进程也不会挂，前端不会收到 channel closed
            log::error!("Axum 服务器运行时发生错误: {}", e);
        }
    });

    Ok(format!("http://{}:{}", my_local_ip, port))
}

pub async fn stop(state: &Arc<ShareManager>) -> Result<(), String> {
    let mut tx_guard = state.shutdown_tx.lock().await;
    if let Some(tx) = tx_guard.take() {
        let _ = tx.send(()).map_err(|e| e.to_string())?;
        Ok(())
    } else {
        Err("ERR_SERVICE_NOT_RUNNING".to_string())
    }
}

fn format_size(bytes: u64) -> String {
    const KB: f64 = 1024.0;
    const MB: f64 = KB * 1024.0;
    const GB: f64 = MB * 1024.0;
    const TB: f64 = GB * 1024.0;

    let size = bytes as f64;

    if size < KB {
        format!("{:.0} B", size)
    } else if size < MB {
        format!("{:.2} KB", size / KB)
    } else if size < GB {
        format!("{:.2} MB", size / MB)
    } else if size < TB {
        format!("{:.2} GB", size / GB)
    } else {
        format!("{:.2} TB", size / TB)
    }
}

// --- 辅助 Handler (API & 静态文件) ---
async fn list_files(
    State(state): State<Arc<AppState>>,
    Query(params): Query<ListParams>,
) -> impl IntoResponse {
    let req_path = params.path.unwrap_or_else(|| "/".to_string());
    let mut real_path = state.base_path.clone();
    real_path.push(req_path.trim_start_matches('/'));

    let mut entries = Vec::new();
    if let Ok(mut read_dir) = tokio::fs::read_dir(real_path).await {
        while let Ok(Some(entry)) = read_dir.next_entry().await {
            let name = entry.file_name().to_string_lossy().to_string();
            if name.starts_with('.') {
                continue;
            } // 忽略隐藏文件

            if let Ok(meta) = entry.metadata().await {
                entries.push(FileInfo {
                    name,
                    is_dir: meta.is_dir(),
                    size: format_size(meta.len()),
                });
            }
        }
    }
    Json(entries)
}

async fn static_handler(uri: Uri) -> impl IntoResponse {
    let path = uri.path().trim_start_matches('/');
    let path = if path.is_empty() { "share.html" } else { path };
    match Asset::get(path) {
        Some(content) => {
            let mime = mime_guess::from_path(path).first_or_octet_stream();
            ([(header::CONTENT_TYPE, mime.as_ref())], content.data).into_response()
        }
        None => (StatusCode::NOT_FOUND, "404").into_response(),
    }
}
