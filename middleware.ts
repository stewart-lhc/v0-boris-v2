import createMiddleware from 'next-intl/middleware';
import { locales } from './i18n';

export default createMiddleware({
  // 支持的语言列表
  locales,

  // 默认语言
  defaultLocale: 'en',

  // 当访问默认语言时，是否在URL中显示语言前缀
  // false: /en/about -> /about
  // true: /en/about -> /en/about
  localePrefix: 'as-needed'
});

export const config = {
  // 更严格的matcher来减少middleware执行
  matcher: [
    // 只匹配真正需要国际化处理的路径，排除静态资源和API
    '/((?!api|_next|_vercel|.*\\.|favicon|robots|sitemap|manifest|opengraph|health|ping|monitor).*)'
  ]
};