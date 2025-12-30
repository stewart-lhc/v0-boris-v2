import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

// 支持的语言列表（根据流量统计选择）
export const locales = [
  'en',    // 英文 - 默认
  'zh-CN', // 中文简体 - 20.99%
  'ja',    // 日文 - 3.58%
  'es',    // 西班牙文 - 墨西哥、哥伦比亚、西班牙
  'it',    // 意大利文 - 2.98%
  'de',    // 德文 - 1.59%
  'fr',    // 法文 - 1.59%
  'pt',    // 葡萄牙文 - 巴西 1.46%
  'pl',    // 波兰文 - 1.46%
  'ru',    // 俄文 - 1.92%
  'tr',    // 土耳其文 - 土耳其市场 #2 排名
  'ar',    // 阿拉伯文 - 中东市场 #3 排名
  'vi',    // 越南文 - 越南市场
  'id',    // 印尼文 - 印度尼西亚市场
  'th',    // 泰文 - 泰国市场
  'hi',    // 印地文 - 印度市场
  'ko',    // 韩文 - 韩国市场
  'nl',    // 荷兰文 - 荷兰、比利时市场
  'sv',    // 瑞典文 - 瑞典市场
] as const;

export type Locale = typeof locales[number];

export const defaultLocale: Locale = 'en';

// RTL (Right-to-Left) languages
export const rtlLocales: Locale[] = ['ar'];

export default getRequestConfig(async ({ locale }) => {
  // 确保locale存在，如果不存在则使用默认值
  const validLocale = locale || defaultLocale;

  // 验证传入的locale是否有效
  if (!locales.includes(validLocale as Locale)) {
    notFound();
  }

  return {
    locale: validLocale,
    messages: (await import(`./messages/${validLocale}.json`)).default
  };
});