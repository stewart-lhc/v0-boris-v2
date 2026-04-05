import Script from "next/script"
import { getAdProvider } from "./types"

/**
 * 广告SDK脚本加载组件
 * 根据环境变量自动加载对应的广告SDK
 * 应该放在 layout.tsx 中的 body 底部
 */
export function AdScripts() {
  const provider = getAdProvider()

  // 不需要广告
  if (provider === 'none') {
    return null
  }

  // AdSense SDK
  if (provider === 'adsense') {
    return (
      <Script
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2180978564190653"
        strategy="lazyOnload"
        crossOrigin="anonymous"
      />
    )
  }

  // Adsterra 不需要全局SDK，每个广告位自己加载 invoke.js
  // 但我们可以预连接域名来加速加载
  if (provider === 'adsterra') {
    return (
      <>
        {/* DNS 预获取和预连接 Adsterra 域名 */}
        <link rel="dns-prefetch" href="//contemplatepushed.com" />
        <link rel="preconnect" href="//contemplatepushed.com" />
      </>
    )
  }

  return null
}

/**
 * 广告相关的 DNS 预获取配置
 * 根据当前广告提供商返回需要预获取的域名
 */
export function getAdDnsPrefetchDomains(): string[] {
  const provider = getAdProvider()

  switch (provider) {
    case 'adsense':
      return [
        'https://pagead2.googlesyndication.com',
        'https://www.googletagmanager.com'
      ]
    case 'adsterra':
      return [
        'https://contemplatepushed.com'
      ]
    default:
      return []
  }
}
