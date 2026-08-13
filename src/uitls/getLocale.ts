import { locale } from '@tauri-apps/plugin-os';
import {isTauri} from "@tauri-apps/api/core";

export async function getSystemLocale() {
  let language: string | null = null;

  if (isTauri()) {
    language = await locale();
  } else {
    language = navigator.language;
  }
  if (!language) return 'en';

  // 转换 zh_CN -> zh-CN
  language = language.replace('_', '-');

  // 转换小写 zh-CN -> zh-cn
  const key: string = language.toLowerCase();
  const short: string = key.split('-')?.[0];

  // 语言枚举
  const map:  Record<string, string> = {
    zh: 'zh',
    en: 'en',
    ja: 'ja',
    ko: 'ko',
    fr: 'fr',
    de: 'de',
  };

  return map?.[key] || map?.[short] || 'en';
}