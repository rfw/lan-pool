import { load } from "@tauri-apps/plugin-store";

let storePromise: ReturnType<typeof load>;

export function getStore() {
  if (!storePromise) {
    storePromise = load("app-settings.bin");
  }
  return storePromise;
}