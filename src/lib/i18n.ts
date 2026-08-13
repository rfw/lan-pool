import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import {getSystemLocale} from "@/uitls/getLocale.ts";

// 引入翻译文件
import en from '../locales/en.json';
import zh from '../locales/zh.json';

export const setupI18n = async () => {
  const lng = await getSystemLocale();

  await i18n
    .use(initReactI18next)
    .init({
      debug: false, // 开发环境开启 debug，生产环境请关闭
      resources: {
        en: { translation: en },
        zh: { translation: zh },
      },
      lng: lng, // 注入检测到的系统语言
      fallbackLng: 'en', // 如果检测不到或没有对应的翻译，默认使用英文
      interpolation: {
        escapeValue: false, // React 默认已经防范 XSS，所以这里关闭
      },
    });
};