"use client"

import { useEffect } from "react"
import { type AdSlot, ADSENSE_CONFIG } from "./types"

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>
  }
}

interface AdsenseAdProps {
  slot: AdSlot
  className?: string
}

// 根据 slot 获取 AdSense 配置
function getAdsenseSlotConfig(slot: AdSlot) {
  const config = ADSENSE_CONFIG.slots[slot]

  // 根据广告位类型返回不同的配置
  switch (slot) {
    case 'header-desktop':
      return {
        adSlot: config.slot,
        style: { display: 'inline-block', width: '728px', height: '90px' },
        format: 'horizontal',
        responsive: false
      }
    case 'header-mobile':
      return {
        adSlot: config.slot,
        style: { display: 'inline-block', width: '320px', height: '50px' },
        format: 'horizontal',
        responsive: false
      }
    case 'faq-sidebar':
      return {
        adSlot: config.slot,
        style: { display: 'inline-block', width: '300px', height: '250px' },
        format: 'rectangle',
        responsive: false
      }
    default:
      return {
        adSlot: config.slot,
        style: { display: 'block' },
        format: 'auto',
        responsive: true
      }
  }
}

export function AdsenseAd({ slot, className = "" }: AdsenseAdProps) {
  const config = getAdsenseSlotConfig(slot)

  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        (window.adsbygoogle = window.adsbygoogle || []).push({})
      }
    } catch (err) {
      console.error("AdSense error:", err)
    }
  }, [])

  return (
    <div className={`adsense-container ${className}`}
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <ins
        className="adsbygoogle"
        style={config.style}
        data-ad-client={ADSENSE_CONFIG.clientId}
        data-ad-slot={config.adSlot}
        data-ad-format={config.format}
        data-full-width-responsive={config.responsive.toString()}
      />
    </div>
  )
}
