'use client'

import { useEffect, useState } from 'react'

interface CriticalCSSLloaderProps {
  children: React.ReactNode
}

/**
 * Critical CSS loader for optimal Core Web Vitals
 * Loads critical CSS first, then defers non-critical styles
 */
export function CriticalCSSLloader({ children }: CriticalCSSLloaderProps) {
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Load critical CSS immediately
    const loadCriticalCSS = () => {
      // Extract critical CSS for above-the-fold content
      const criticalCSS = `
        /* Critical styles for LCP optimization */
        .font-sans { font-family: var(--font-geist-sans); font-display: swap; }
        .font-mono { font-family: var(--font-geist-mono); font-display: swap; }
        .antialiased { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }

        /* Critical layout styles */
        .container { max-width: 1200px; margin: 0 auto; padding: 0 1rem; }
        .grid { display: grid; gap: 1rem; }
        .flex { display: flex; }
        .flex-col { flex-direction: column; }
        .items-center { align-items: center; }
        .justify-center { justify-content: center; }

        /* Critical color styles */
        .dark { color-scheme: dark; }
        .bg-background { background-color: var(--background); }
        .text-foreground { color: var(--foreground); }

        /* Critical hero styles */
        .hero-section { min-height: 60vh; display: flex; align-items: center; justify-content: center; }
        .gradient-text { background: linear-gradient(135deg, var(--primary) 0%, var(--primary-foreground) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
      `

      // Inject critical CSS
      const style = document.createElement('style')
      style.setAttribute('data-critical', 'true')
      style.textContent = criticalCSS
      document.head.appendChild(style)

      setIsLoaded(true)
    }

    // Load non-critical CSS after page load
    const loadNonCriticalCSS = () => {
      // Defer loading of non-critical stylesheets
      const nonCriticalSheets = [
        '/css/animations.css',
        '/css/effects.css',
        '/css/components.css'
      ]

      nonCriticalSheets.forEach(href => {
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = href
        link.media = 'print' // Load with low priority
        link.onload = () => {
          link.media = 'all' // Switch to all media after load
        }
        document.head.appendChild(link)
      })
    }

    // Load critical CSS immediately
    loadCriticalCSS()

    // Load non-critical CSS after page load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', loadNonCriticalCSS)
    } else {
      // If page is already loaded, wait a bit to avoid blocking
      setTimeout(loadNonCriticalCSS, 100)
    }

    return () => {
      // Cleanup critical CSS after full styles are loaded
      const criticalStyle = document.querySelector('style[data-critical]')
      if (criticalStyle) {
        setTimeout(() => criticalStyle.remove(), 5000)
      }
    }
  }, [])

  return isLoaded ? children : null
}

/**
 * Resource hints for optimal loading performance
 */
export function ResourceHints() {
  return (
    <>
      {/* DNS prefetch for critical third-party domains */}
      <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
      <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
      <link rel="dns-prefetch" href="https://analytics.google.com" />

      {/* Preconnect for critical resources */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

      {/* Preload critical fonts */}
      <link
        rel="preload"
        href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap"
        as="style"
        onLoad={(e) => {
          const target = e.target as HTMLLinkElement
          target.rel = 'stylesheet'
        }}
      />

      {/* Preload critical images */}
      <link rel="preload" href="/logo-32.avif" as="image" type="image/avif" />
      <link rel="preload" href="/logo-32.webp" as="image" type="image/webp" />

      {/* Module preloading for faster JS execution */}
      <link rel="modulepreload" href="/_next/static/chunks/main.js" />
      <link rel="modulepreload" href="/_next/static/chunks/framework.js" />
    </>
  )
}

/**
 * JavaScript loading optimizer
 */
export function ScriptOptimizer() {
  useEffect(() => {
    // Optimize script loading order
    const optimizeScriptLoading = () => {
      // Defer non-critical scripts
      const scripts = document.querySelectorAll('script[src]')
      scripts.forEach(script => {
        const src = script.getAttribute('src') || ''

        // Defer analytics and ads scripts
        if (src.includes('googletagmanager') ||
            src.includes('adsbygoogle') ||
            src.includes('analytics')) {
          script.setAttribute('defer', 'true')
          script.setAttribute('fetchpriority', 'low')
        }

        // Preload critical scripts
        if (src.includes('main.js') || src.includes('framework.js')) {
          script.setAttribute('fetchpriority', 'high')
        }
      })
    }

    // Optimize after page load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', optimizeScriptLoading)
    } else {
      optimizeScriptLoading()
    }
  }, [])

  return null
}

/**
 * Performance observer for real-time Core Web Vitals monitoring
 */
export function PerformanceObserver() {
  useEffect(() => {
    if (typeof window === 'undefined') return

    // Monitor Largest Contentful Paint (LCP)
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries()
      const lastEntry = entries[entries.length - 1] as any

      console.log('[Performance] LCP:', {
        value: lastEntry.startTime,
        element: lastEntry.element?.tagName,
        url: lastEntry.url,
        size: lastEntry.size
      })

      // Report to analytics
      if (window.gtag) {
        window.gtag('event', 'web_vitals_lcp', {
          value: Math.round(lastEntry.startTime),
          element: lastEntry.element?.tagName,
          url: lastEntry.url
        })
      }
    })

    // Monitor First Input Delay (FID)
    const fidObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries()
      entries.forEach((entry: any) => {
        console.log('[Performance] FID:', {
          value: entry.processingStart - entry.startTime,
          target: entry.target?.tagName,
          type: entry.name
        })

        if (window.gtag) {
          window.gtag('event', 'web_vitals_fid', {
            value: Math.round(entry.processingStart - entry.startTime),
            target: entry.target?.tagName,
            type: entry.name
          })
        }
      })
    })

    // Monitor Cumulative Layout Shift (CLS)
    let clsValue = 0
    const clsObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries() as any[]
      entries.forEach(entry => {
        if (!entry.hadRecentInput) {
          clsValue += entry.value
        }
      })

      console.log('[Performance] CLS:', {
        value: clsValue,
        entries: entries.length
      })

      if (window.gtag) {
        window.gtag('event', 'web_vitals_cls', {
          value: Math.round(clsValue * 1000) / 1000
        })
      }
    })

    try {
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true })
      fidObserver.observe({ type: 'first-input', buffered: true })
      clsObserver.observe({ type: 'layout-shift', buffered: true })
    } catch (error) {
      console.warn('Performance Observer not supported')
    }

    return () => {
      lcpObserver.disconnect()
      fidObserver.disconnect()
      clsObserver.disconnect()
    }
  }, [])

  return null
}

declare global {
  interface Window {
    gtag?: (...args: any[]) => void
  }
}