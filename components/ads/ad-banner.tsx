"use client"

import { type AdSlot, getAdProvider } from "./types"
import { AdsterraAd } from "./adsterra-ad"
import { AdsenseAd } from "./adsense-ad"

interface AdBannerProps {
  slot: AdSlot
  className?: string
}

/**
 * 统一的广告Banner组件
 * 根据环境变量 NEXT_PUBLIC_AD_PROVIDER 自动选择广告提供商
 *
 * @example
 * // 桌面端 Header 广告 (468x60)
 * <AdBanner slot="header-desktop" className="hidden md:flex" />
 *
 * // 移动端 Header 广告 (320x50)
 * <AdBanner slot="header-mobile" className="flex md:hidden" />
 *
 * // FAQ 侧边栏广告 (160x300)
 * <AdBanner slot="faq-sidebar" />
 */
export function AdBanner({ slot, className = "" }: AdBannerProps) {
  const provider = getAdProvider()

  // 如果广告被禁用，不渲染任何内容
  if (provider === 'none') {
    return null
  }

  // AdSense 使用自动广告时不渲染手动广告位
  if (provider === 'adsense') {
    return null
  }

  // 根据提供商渲染对应的广告组件
  if (provider === 'adsterra') {
    return <AdsterraAd slot={slot} className={className} />
  }

  if (provider === 'adsense') {
    return <AdsenseAd slot={slot} className={className} />
  }

  return null
}

/**
 * 响应式 Header 广告组件
 * 自动根据屏幕尺寸显示桌面端或移动端广告
 */
export function HeaderAdBanner({ className = "" }: { className?: string }) {
  const provider = getAdProvider()

  if (provider !== 'adsterra') {
    return null
  }

  return (
    <div className={`w-full flex justify-center py-2 bg-background/50 ${className}`}>
      {/* 桌面端: 468x60 */}
      <AdBanner slot="header-desktop" className="hidden md:flex" />
      {/* 移动端: 320x50 */}
      <AdBanner slot="header-mobile" className="flex md:hidden" />
    </div>
  )
}

/**
 * FAQ 区域广告组件
 * 160x300 矩形广告
 */
export function FaqAdBanner({ className = "" }: { className?: string }) {
  const provider = getAdProvider()

  if (provider !== 'adsterra') {
    return null
  }

  return (
    <div className={`flex justify-center py-4 ${className}`}>
      <AdBanner slot="faq-sidebar" />
    </div>
  )
}

/**
 * 内容中插广告组件
 * 300x250 中等矩形广告，用于长文档内容中间
 * 适用于 how-to-use, devices, glossary, privacy 等页面
 */
export function ContentAdBanner({ className = "" }: { className?: string }) {
  const provider = getAdProvider()

  if (provider !== 'adsterra') {
    return null
  }

  return (
    <div className={`flex justify-center py-8 my-8 ${className}`}>
      <AdBanner slot="content-mid" />
    </div>
  )
}

/**
 * 内容中插广告组件（替代尺寸）
 * 160x300 广告，用于同页第二个位置避免尺寸重复
 */
export function ContentAdBannerAlt({ className = "" }: { className?: string }) {
  const provider = getAdProvider()

  if (provider !== 'adsterra') {
    return null
  }

  return (
    <div className={`flex justify-center py-8 my-8 ${className}`}>
      <AdBanner slot="content-mid-alt" />
    </div>
  )
}

/**
 * Leaderboard 页面顶部广告组件
 * 300x250 矩形广告
 */
export function LeaderboardTopAdBanner({ className = "" }: { className?: string }) {
  const provider = getAdProvider()

  if (provider !== 'adsterra') {
    return null
  }

  return (
    <div className={`flex justify-center py-4 ${className}`}>
      <AdBanner slot="leaderboard-top" />
    </div>
  )
}

/**
 * Leaderboard 页面中部广告组件
 * 160x300 矩形广告，用于排行榜中间插入
 */
export function LeaderboardMidAdBanner({ className = "" }: { className?: string }) {
  const provider = getAdProvider()

  if (provider !== 'adsterra') {
    return null
  }

  return (
    <div className={`flex justify-center py-6 my-4 ${className}`}>
      <AdBanner slot="leaderboard-mid" />
    </div>
  )
}

/**
 * GPU 测试结果页广告组件
 * 300x250 矩形广告，显示在测试结果下方
 */
export function GpuTestResultAdBanner({ className = "" }: { className?: string }) {
  const provider = getAdProvider()

  if (provider !== 'adsterra') {
    return null
  }

  return (
    <div className={`flex justify-center py-6 mt-8 ${className}`}>
      <AdBanner slot="gpu-test-result" />
    </div>
  )
}

/**
 * Footer 全站横幅广告组件
 * 160x600 纵向广告，避免与页面其他尺寸重复
 */
export function FooterAdBanner({ className = "" }: { className?: string }) {
  const provider = getAdProvider()

  if (provider !== 'adsterra') {
    return null
  }

  return (
    <div className={`flex justify-center py-3 border-t border-border/50 ${className}`}>
      <AdBanner slot="footer-banner" />
    </div>
  )
}
