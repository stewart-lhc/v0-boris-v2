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
  // 匹配所有路径，除了以下路径：
  // - api routes
  // - _next 静态文件
  // - favicon.ico
  // - robots.txt
  // - sitemap.xml
  // - 其他静态文件
  matcher: [
    // 匹配所有路径，除了以 . 开头或包含 _next 的路径
    '/((?!api|_next|_vercel|.*\\.).*)',
    // 允许根路径
    '/',
    // 允许动态路由
    '/(en|zh-CN|ja|es|it|de|fr|pt|pl|ru)/:path*'
  ]
};