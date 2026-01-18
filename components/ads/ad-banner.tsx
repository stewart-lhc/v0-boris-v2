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
 * // 桌面端 Header 广告 (728x90)
 * <AdBanner slot="header-desktop" className="hidden md:flex" />
 *
 * // 移动端 Header 广告 (320x50)
 * <AdBanner slot="header-mobile" className="flex md:hidden" />
 *
 * // FAQ 侧边栏广告 (300x250)
 * <AdBanner slot="faq-sidebar" />
 */
export function AdBanner({ slot, className = "" }: AdBannerProps) {
  const provider = getAdProvider()

  // 如果广告被禁用，不渲染任何内容
  if (provider === 'none') {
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

  if (provider === 'none') {
    return null
  }

  return (
    <div className={`w-full flex justify-center py-2 bg-background/50 ${className}`}>
      {/* 桌面端: 728x90 */}
      <AdBanner slot="header-desktop" className="hidden md:flex" />
      {/* 移动端: 320x50 */}
      <AdBanner slot="header-mobile" className="flex md:hidden" />
    </div>
  )
}

/**
 * FAQ 区域广告组件
 * 300x250 中等矩形广告
 */
export function FaqAdBanner({ className = "" }: { className?: string }) {
  const provider = getAdProvider()

  if (provider === 'none') {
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

  if (provider === 'none') {
    return null
  }

  return (
    <div className={`flex justify-center py-8 my-8 ${className}`}>
      <AdBanner slot="content-mid" />
    </div>
  )
}

/**
 * Leaderboard 页面顶部广告组件
 * 响应式：桌面端 728x90，移动端 300x250
 */
export function LeaderboardTopAdBanner({ className = "" }: { className?: string }) {
  const provider = getAdProvider()

  if (provider === 'none') {
    return null
  }

  return (
    <div className={`flex justify-center py-4 ${className}`}>
      {/* 桌面端: 728x90 */}
      <AdBanner slot="leaderboard-top" className="hidden md:flex" />
      {/* 移动端: 复用 300x250 */}
      <AdBanner slot="leaderboard-mid" className="flex md:hidden" />
    </div>
  )
}

/**
 * Leaderboard 页面中部广告组件
 * 300x250 矩形广告，用于排行榜中间插入
 */
export function LeaderboardMidAdBanner({ className = "" }: { className?: string }) {
  const provider = getAdProvider()

  if (provider === 'none') {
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

  if (provider === 'none') {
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
 * 响应式：桌面端 728x90，移动端复用 300x250
 */
export function FooterAdBanner({ className = "" }: { className?: string }) {
  const provider = getAdProvider()

  if (provider === 'none') {
    return null
  }

  return (
    <div className={`flex justify-center py-3 border-t border-border/50 ${className}`}>
      {/* 桌面端: 728x90 */}
      <AdBanner slot="footer-banner" className="hidden md:flex" />
      {/* 移动端: 复用 300x250 */}
      <AdBanner slot="content-mid" className="flex md:hidden" />
    </div>
  )
}
