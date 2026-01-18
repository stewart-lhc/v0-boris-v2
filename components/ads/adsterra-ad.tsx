"use client"

import { useId } from "react"
import Script from "next/script"
import { type AdSlot, ADSTERRA_CONFIG } from "./types"

interface AdsterraAdProps {
  slot: AdSlot
  className?: string
}

/**
 * AdsterraAd Component
 *
 * Uses Next.js Script component for proper third-party script loading.
 * The script strategy ensures scripts load in the correct order:
 * 1. beforeInteractive - atOptions runs first
 * 2. afterInteractive - invoke.js runs after page is interactive
 */
export function AdsterraAd({ slot, className = "" }: AdsterraAdProps) {
  const uniqueId = useId().replace(/:/g, '-')
  const config = ADSTERRA_CONFIG[slot]
  const containerId = `adsterra-${slot}-${uniqueId}`

  return (
    <div
      id={containerId}
      className={`adsterra-container ${className}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: config.size.width,
        minHeight: config.size.height,
      }}
      data-ad-slot={slot}
    >
      {/* Adsterra atOptions script - must run before invoke.js */}
      <Script
        id={`atOptions-${containerId}`}
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            (function() {
              window.atOptions = {
                'key': '${config.key}',
                'format': 'iframe',
                'height': ${config.size.height},
                'width': ${config.size.width},
                'params': {}
              };
            })();
          `
        }}
      />
      {/* Adsterra invoke.js - loads after atOptions is set */}
      <Script
        src={`//contemplatepushed.com/${config.key}/invoke.js`}
        strategy="afterInteractive"
      />
    </div>
  )
}
