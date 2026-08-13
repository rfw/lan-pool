use std::sync::Arc;
use tauri::{Manager, State, AppHandle, WebviewWindowBuilder, WebviewUrl};

pub mod i18n;
mod share_service;
mod tray; // 声明新模块 // 告诉编译器去寻找同级目录下的 i18n.rs

#[tauri::command]
async fn start_sharing(
    manager: State<'_, Arc<share_service::ShareManager>>,
    path: String,
    port: u16,
) -> Result<String, String> {
    share_service::start(&manager, path, port).await
}

#[tauri::command]
async fn stop_sharing(manager: State<'_, Arc<share_service::ShareManager>>) -> Result<(), String> {
    share_service::stop(&manager).await
}

// --- 新增：关闭启动页并显示主窗口的指令 ---
#[tauri::command]
fn close_splashscreen(app: AppHandle) {
    // 1. 获取窗口实例
    let splash = app.get_webview_window("splashscreen");
    let main = app.get_webview_window("main");

    // 2. 无论 splash 是否存在，必须让主窗口显示
    if let Some(main_win) = main {
        // 如果 splash 还在，尝试同步位置
        if let Some(splash_win) = splash.as_ref() {
            if let Ok(pos) = splash_win.outer_position() {
                let _ = main_win.set_position(pos);
            }
        }

        // 关键：强制显示并聚焦主窗口
        let _ = main_win.show();
        let _ = main_win.set_focus();

        // println!("主窗口显示自 close_splashscreen");
    }

    // 3. 异步关闭启动页（延迟一小会儿，防止主窗口闪烁）
    if let Some(splash_win) = splash {
        let _ = splash_win.close();
    }
}

// run
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let share_manager = Arc::new(share_service::ShareManager::new());

    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.show();
                let _ = w.set_focus();
            }
        }))
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(
            tauri_plugin_log::Builder::new()
                .level(tauri_plugin_log::log::LevelFilter::Info)
                .build(),
        )
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .setup(move |app| {
            // 注入状态
            app.manage(share_manager);

            // 调用封装好的托盘初始化函数
            tray::init_tray(app.handle())?;

            // 创建 splashscreen 窗口
            WebviewWindowBuilder::new(
                app,
                "splashscreen",
                WebviewUrl::App("splashscreen.html".into()),
            )
            .decorations(false)
            .resizable(false)
            // 窗口大小
            .inner_size(600.0, 380.0)
            // 最小尺寸
            .min_inner_size(600.0, 380.0)
            // 最大尺寸
            .max_inner_size(600.0, 380.0)
            .center()
            .build()?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            start_sharing,
            stop_sharing,
            close_splashscreen
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
