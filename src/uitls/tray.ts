// import {isTauri} from "@tauri-apps/api/core";
// import { TrayIcon } from '@tauri-apps/api/tray';
// import { Menu } from '@tauri-apps/api/menu';
// import {defaultWindowIcon} from "@tauri-apps/api/app";
// import {getCurrentWindow} from "@tauri-apps/api/window";
// import { exit } from '@tauri-apps/plugin-process';
// import config from "../../config";
//
// const TRAY_ID = 'lan-pool-tray-id';
//
// async function onTrayMenuClick(itemId: string) {
//   switch (itemId) {
//     case 'show':
//       // 1. 获取当前窗口并显示、置顶
//       const win = getCurrentWindow();
//       const isVisible = await win.isVisible();
//       if (!isVisible) {
//         await win.show();
//       }
//       await win.unminimize();
//       await win.setFocus();
//       break;
//
//     case 'about':
//       // 2. 使用 shell 插件打开外部浏览器链接
//       config.aboutUrl && open(config.aboutUrl);
//       break;
//
//     case 'quit':
//       // 3. 退出应用
//       await exit(0);
//       break;
//
//     default:
//       break;
//   }
// }
//
//
// // export const tray  = async () => {
// //   if (!isTauri()) return null;
// //
// //   let trayHas = await TrayIcon.getById(TRAY_ID);
// //   console.log("trayHas", trayHas)
// //   if (trayHas) {
// //     // 如果存在，直接返回或者先移除再重建（防止菜单不更新）
// //     // return trayHas;
// //     await trayHas.remove(); // 推荐：先移除旧的，确保 HMR 后状态最新
// //   }
// //
// //   const appIcon = await defaultWindowIcon();
// //   if (!appIcon) {
// //     throw new Error("无法加载默认应用图标");
// //   }
// //
// //   const menu = await Menu.new({
// //     items: [
// //       { id: 'show', text: '显示窗口', action: onTrayMenuClick},
// //       { id: 'about', text: '关于', action: onTrayMenuClick},
// //       { id: 'quit', text: '退出', action: onTrayMenuClick},
// //     ],
// //   });
// //
// //   const options = {
// //     id: TRAY_ID,
// //     menu,
// //     title: "lan-pool",
// //     menuOnLeftClick: true,
// //     icon: appIcon,
// //   };
// //
// //   await TrayIcon.new(options);
// // }