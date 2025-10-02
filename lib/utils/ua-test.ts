/**
 * Test file for User Agent detection utilities
 * This file demonstrates usage of the detectBrowserOs function
 */

import { useState, useEffect } from 'react'
import {
  detectBrowserOs,
  detectBrowserOsSync,
  isMobile,
  getBrowserName,
  getOSName,
  type BrowserOS
} from './ua'

// Example usage in a component or utility function
export async function getBrowserInfo(): Promise<string> {
  try {
    const info: BrowserOS = await detectBrowserOs()
    return `${info.browser} on ${info.os}`
  } catch (error) {
    console.error('Failed to detect browser/OS:', error)
    return 'Unknown Browser on Unknown OS'
  }
}

// Synchronous version for immediate use
export function getBrowserInfoSync(): string {
  try {
    const info = detectBrowserOsSync()
    return `${info.browser} on ${info.os}`
  } catch (error) {
    console.error('Failed to detect browser/OS:', error)
    return 'Unknown Browser on Unknown OS'
  }
}

// Check if running on mobile device
export function checkMobile(): boolean {
  return isMobile()
}

// Get simplified browser and OS names
export function getSimpleBrowserInfo(): string {
  const browser = getBrowserName()
  const os = getOSName()
  return `${browser} on ${os}`
}

// Example React hook for browser detection
export function useBrowserDetection() {
  const [browserOS, setBrowserOS] = useState<BrowserOS | null>(null)

  useEffect(() => {
    detectBrowserOs().then(setBrowserOS)
  }, [])

  return browserOS
}