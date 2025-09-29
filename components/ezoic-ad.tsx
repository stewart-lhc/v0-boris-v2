"use client"

import { useEffect } from "react"

interface EzoicAdProps {
  placementId: number
}

interface EzoicMultiAdProps {
  placementIds: number[]
}

declare global {
  interface Window {
    ezstandalone?: {
      cmd: Array<() => void>
      showAds: (placementId: number | number[]) => void
    }
  }
}

// Single ad placement - DO NOT add styles per Ezoic guidelines
export function EzoicAd({ placementId }: EzoicAdProps) {
  useEffect(() => {
    // Show single ad
    if (typeof window !== "undefined" && window.ezstandalone) {
      window.ezstandalone.cmd.push(() => {
        window.ezstandalone?.showAds(placementId)
      })
    }
  }, [placementId])

  return (
    <div id={`ezoic-pub-ad-placeholder-${placementId}`} />
  )
}

// Multiple ads - show all in single call for better performance
export function EzoicMultiAd({ placementIds }: EzoicMultiAdProps) {
  useEffect(() => {
    // Show all ads in single call to reduce server requests
    if (typeof window !== "undefined" && window.ezstandalone && placementIds.length > 0) {
      window.ezstandalone.cmd.push(() => {
        window.ezstandalone?.showAds(placementIds)
      })
    }
  }, [placementIds])

  return (
    <>
      {placementIds.map((placementId) => (
        <div
          key={placementId}
          id={`ezoic-pub-ad-placeholder-${placementId}`}
        />
      ))}
    </>
  )
}