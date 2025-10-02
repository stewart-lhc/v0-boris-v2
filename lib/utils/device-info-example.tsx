/**
 * Example usage of Browser/OS detection in a Next.js component
 * This demonstrates practical usage patterns for the UA detection utilities
 */

'use client'

import { useEffect, useState } from 'react'
import { detectBrowserOs, detectBrowserOsSync, isMobile, type BrowserOS } from './ua'

interface DeviceInfoProps {
  showMobileWarning?: boolean
  className?: string
}

export function DeviceInfo({ showMobileWarning = false, className = '' }: DeviceInfoProps) {
  const [browserOS, setBrowserOS] = useState<BrowserOS | null>(null)
  const [mobile, setMobile] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const detectDevice = async () => {
      try {
        setLoading(true)

        // Detect browser and OS information
        const info = await detectBrowserOs()
        setBrowserOS(info)

        // Check if mobile device
        const isMobileDevice = isMobile()
        setMobile(isMobileDevice)

      } catch (error) {
        console.error('Failed to detect device info:', error)
        setBrowserOS({ browser: 'Unknown Browser', os: 'Unknown OS' })
        setMobile(false)
      } finally {
        setLoading(false)
      }
    }

    detectDevice()
  }, [])

  if (loading) {
    return (
      <div className={className}>
        <p className="text-sm text-muted-foreground">Detecting device...</p>
      </div>
    )
  }

  return (
    <div className={className}>
      {browserOS && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Browser:</span>
            <span className="text-sm text-muted-foreground">{browserOS.browser}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">OS:</span>
            <span className="text-sm text-muted-foreground">{browserOS.os}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Device Type:</span>
            <span className="text-sm text-muted-foreground">
              {mobile ? 'Mobile' : 'Desktop'}
            </span>
          </div>

          {showMobileWarning && mobile && (
            <div className="mt-3 p-3 bg-orange-50 border border-orange-200 rounded-md">
              <p className="text-sm text-orange-800">
                ⚠️ This application is optimized for desktop browsers.
                Some features may not work properly on mobile devices.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Hook for browser detection with error handling
export function useBrowserDetection() {
  const [browserOS, setBrowserOS] = useState<BrowserOS | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const detect = async () => {
      try {
        const info = await detectBrowserOs()

        if (mounted) {
          setBrowserOS(info)
          setError(null)
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Detection failed')
          setBrowserOS({ browser: 'Unknown Browser', os: 'Unknown OS' })
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    detect()

    return () => {
      mounted = false
    }
  }, [])

  return { browserOS, error, loading, mobile: isMobile() }
}

// Utility function to check browser compatibility
export function checkBrowserCompatibility(): {
  isCompatible: boolean
  warnings: string[]
  browserInfo: string
} {
  const warnings: string[] = []
  let isCompatible = true

  try {
    // Get browser info synchronously for immediate checks
    const { browser, os } = detectBrowserOsSync()
    const browserInfo = `${browser} on ${os}`

    // Check for modern features
    if (!window.navigator.userAgentData && !window.navigator.userAgent) {
      warnings.push('Unable to detect browser information')
      isCompatible = false
    }

    // Check for WebGL support (important for the volume shader)
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) {
      warnings.push('WebGL is not supported - GPU features will not work')
      isCompatible = false
    }

    // Check for specific browser issues
    if (browser.toLowerCase().includes('internet explorer')) {
      warnings.push('Internet Explorer is not supported')
      isCompatible = false
    }

    // Mobile compatibility warning
    if (isMobile()) {
      warnings.push('Mobile browsers may have limited performance')
    }

    return { isCompatible, warnings, browserInfo }

  } catch (error) {
    return {
      isCompatible: false,
      warnings: ['Browser detection failed'],
      browserInfo: 'Unknown Browser on Unknown OS'
    }
  }
}