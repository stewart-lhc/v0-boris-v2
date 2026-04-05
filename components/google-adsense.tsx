"use client"

import { useEffect } from "react"

interface GoogleAdProps {
  adSlot: string
  adFormat?: string
  fullWidthResponsive?: boolean
  style?: React.CSSProperties
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>
  }
}

// Single Google AdSense ad unit
export function GoogleAd({
  adSlot,
  adFormat = "auto",
  fullWidthResponsive = true,
  style = { display: "block" }
}: GoogleAdProps) {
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
    <ins
      className="adsbygoogle"
      style={style}
      data-ad-client="ca-pub-2180978564190653"
      data-ad-slot={adSlot}
      data-ad-format={adFormat}
      data-full-width-responsive={fullWidthResponsive.toString()}
    />
  )
}

// Multiple ad units wrapper for better organization
export function GoogleAdContainer({ children }: { children: React.ReactNode }) {
  return (
    <div className="google-ads-container">
      {children}
    </div>
  )
}
