use crate::i18n;
use crate::share_service::{self, ShareManager};
use std::sync::Arc;
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager,
};
use tauri_plugin_opener::OpenerExt;

// 托盘菜单 关于
const ABOUT_URL: &str = "https://github.com/rfw/lan-pool";

pub fn init_tray(app: &AppHandle) -> tauri::Result<()> {
    let lang = tauri_plugin_os::locale().unwrap_or_else(|| "en".to_string());
    let i18n = i18n::get_locales(lang);

    // 1. 创建菜单项
    let show_i = MenuItem::with_id(app, "show", i18n.show, true, None::<&str>)?;
    let about_i = MenuItem::with_id(app, "about", i18n.about, true, None::<&str>)?;
    let quit_i = MenuItem::with_id(app, "quit", i18n.quit, true, None::<&str>)?;

    let menu = Menu::with_items(app, &[&show_i, &about_i, &quit_i])?;

    // 2. 构建托盘
    let _ = TrayIconBuilder::with_id("main-tray")
        .icon(app.default_window_icon().unwrap().clone())
        .menu(&menu)
        .show_menu_on_left_click(false) // 左键点击触发事件而非菜单
        .on_menu_event(move |app, event| match event.id.as_ref() {
            "show" => {
                handle_show_window(app);
            }
            "about" => {
                let _ = app.opener().open_url(ABOUT_URL, None::<&str>);
            }
            "quit" => {
                let app_handle = app.clone();
                tauri::async_runtime::spawn(async move {
                    let manager = app_handle.state::<Arc<ShareManager>>();
                    let _ = share_service::stop(&manager).await;
                    app_handle.exit(0);
                });
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                ..
            } = event
            {
                handle_show_window(tray.app_handle());
            }
        })
        .build(app)?;

    Ok(())
}

// 提取公共的窗口显示逻辑
fn handle_show_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        if !window.is_visible().unwrap_or(false) {
            let _ = window.show();
        }
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}
