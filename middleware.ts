import createMiddleware from 'next-intl/middleware';
import { locales } from './i18n';

export default createMiddleware({
  // 支持的语言列表
  locales,

  // 默认语言
  defaultLocale: 'en',

  // 总是显示语言前缀，避免路由混乱
  // 所有语言（包括英语）都将有前缀：/en/, /zh-CN/, /ja/ 等
  // 这样可以确保语言切换正常工作，避免从其他语言页面切换到英语时出现问题
  localePrefix: 'always'
});

export const config = {
  // 更严格的matcher来减少middleware执行
  matcher: [
    // 只匹配真正需要国际化处理的路径，排除静态资源和API
    '/((?!api|_next|_vercel|.*\\.|favicon|robots|sitemap|manifest|opengraph|health|ping|monitor).*)'
  ]
};