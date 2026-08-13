/**
 * 获取win
 */
import {getCurrentWindow} from "@tauri-apps/api/window";
import {invoke, isTauri} from "@tauri-apps/api/core";
import {open} from "@tauri-apps/plugin-dialog";
import {getVersion} from "@tauri-apps/api/app";

// 获取win
export async function getWin() {
  if (!isTauri()) return null;
  return getCurrentWindow();
}

// 选择路径
export async function pickDir() {
  if (!isTauri()) return null;
  return await open({
    directory: true,
    multiple: false,
  });
}

// 获取app版本
export function getAppVersion(){
  if (!isTauri()) return Promise.resolve("");
  return getVersion();
}

// 关闭加载屏
// function sleep(seconds: number): Promise<void> {
//   return new Promise(resolve => setTimeout(resolve, seconds * 1000));
// }

export async function closeSplashScreen() {
  if (!isTauri()) return Promise.resolve();
  // await sleep(5);
  return invoke('close_splashscreen');
}