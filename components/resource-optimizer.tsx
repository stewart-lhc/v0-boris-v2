import { useEffect, useMemo } from 'react'

interface ResourceOptimizerProps {
  enablePreloading?: boolean
  enablePrefetching?: boolean
  enablePreconnecting?: boolean
  criticalResources?: string[]
  onOptimizationComplete?: (metrics: OptimizationMetrics) => void
}

interface OptimizationMetrics {
  preloadTime: number
  dnsLookupTime: number
  connectionTime: number
  resourceCount: number
}

/**
 * Advanced resource optimization for Core Web Vitals
 * Implements intelligent preloading, prefetching, and connection optimization
 */
export function ResourceOptimizer({
  enablePreloading = true,
  enablePrefetching = true,
  enablePreconnecting = true,
  criticalResources = [],
  onOptimizationComplete
}: ResourceOptimizerProps) {
  const metrics = useMemo(() => ({
    preloadTime: 0,
    dnsLookupTime: 0,
    connectionTime: 0,
    resourceCount: 0
  }), [])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const startTime = performance.now()

    // Optimize DNS lookups and connections
    const optimizeConnections = () => {
      const criticalDomains = [
        'https://fonts.googleapis.com',
        'https://fonts.gstatic.com',
        'https://www.googletagmanager.com',
        'https://pagead2.googlesyndication.com',
        'https://analytics.google.com',
        'https://consent.cookiebot.com'
      ]

      criticalDomains.forEach(domain => {
        // Preconnect to critical domains
        const preconnectLink = document.createElement('link')
        preconnectLink.rel = 'preconnect'
        preconnectLink.href = domain
        if (domain.includes('gstatic')) {
          preconnectLink.crossOrigin = 'anonymous'
        }
        document.head.appendChild(preconnectLink)

        // DNS prefetch as fallback
        const dnsPrefetchLink = document.createElement('link')
        dnsPrefetchLink.rel = 'dns-prefetch'
        dnsPrefetchLink.href = domain
        document.head.appendChild(dnsPrefetchLink)
      })

      metrics.dnsLookupTime = performance.now() - startTime
      metrics.resourceCount += criticalDomains.length * 2
    }

    // Preload critical resources
    const preloadCriticalResources = () => {
      const defaultCriticalResources = [
        // Critical fonts
        {
          href: '/fonts/geist-sans.woff2',
          as: 'font',
          type: 'font/woff2',
          crossOrigin: 'anonymous'
        },
        {
          href: '/fonts/geist-mono.woff2',
          as: 'font',
          type: 'font/woff2',
          crossOrigin: 'anonymous'
        },
        // Critical images
        {
          href: '/logo-32.avif',
          as: 'image',
          type: 'image/avif'
        },
        {
          href: '/logo-32.webp',
          as: 'image',
          type: 'image/webp'
        },
        {
          href: '/logo-192.avif',
          as: 'image',
          type: 'image/avif'
        },
        // Critical scripts
        {
          href: '/js/webgl-detector.js',
          as: 'script'
        },
        {
          href: '/js/performance-monitor.js',
          as: 'script'
        }
      ]

      const resourcesToPreload = criticalResources.length > 0
        ? criticalResources.map(href => ({ href, as: 'fetch' }))
        : defaultCriticalResources

      resourcesToPreload.forEach(resource => {
        const link = document.createElement('link')
        link.rel = 'preload'
        link.href = resource.href
        link.as = resource.as as any
        if (resource.type) link.type = resource.type
        if (resource.crossOrigin) link.crossOrigin = resource.crossOrigin
        link.fetchPriority = 'high'

        // Remove after loading to avoid memory leaks
        link.onload = () => {
          setTimeout(() => link.remove(), 1000)
        }

        document.head.appendChild(link)
        metrics.resourceCount++
      })

      metrics.preloadTime = performance.now() - startTime
    }

    // Prefetch next likely resources
    const prefetchNextResources = () => {
      const nextLikelyResources = [
        '/shaders/volume-raymarch.frag',
        '/shaders/volume-raymarch.wgsl',
        '/workers/ssim.worker.js',
        '/lib/utils/loadNpz.js',
        '/lib/utils/ssim.js'
      ]

      nextLikelyResources.forEach(href => {
        const link = document.createElement('link')
        link.rel = 'prefetch'
        link.href = href
        link.as = 'fetch'
        document.head.appendChild(link)
        metrics.resourceCount++
      })
    }

    // Implement resource hints based on user behavior
    const implementSmartHints = () => {
      // Monitor user interactions to predict next actions
      let hoverTimeout: NodeJS.Timeout

      const handleLinkHover = (event: MouseEvent) => {
        const target = event.target as HTMLAnchorElement
        if (target.tagName === 'A' && target.href) {
          clearTimeout(hoverTimeout)
          hoverTimeout = setTimeout(() => {
            // Prefetch on hover after 100ms
            const link = document.createElement('link')
            link.rel = 'prefetch'
            link.href = target.href
            document.head.appendChild(link)

            setTimeout(() => link.remove(), 5000) // Clean up after 5s
          }, 100)
        }
      }

      const handleLinkLeave = () => {
        clearTimeout(hoverTimeout)
      }

      document.addEventListener('mouseover', handleLinkHover)
      document.addEventListener('mouseout', handleLinkLeave)

      return () => {
        document.removeEventListener('mouseover', handleLinkHover)
        document.removeEventListener('mouseout', handleLinkLeave)
        clearTimeout(hoverTimeout)
      }
    }

    // Optimize service worker registration
    const optimizeServiceWorker = () => {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none'
        }).then(registration => {
          console.log('Service Worker registered:', registration)
        }).catch(error => {
          console.warn('Service Worker registration failed:', error)
        })
      }
    }

    // Initialize optimizations
    if (enablePreconnecting) optimizeConnections()
    if (enablePreloading) preloadCriticalResources()
    if (enablePrefetching) {
      // Delay prefetch to avoid competing with critical resources
      setTimeout(prefetchNextResources, 2000)
      implementSmartHints()
    }

    // Report metrics
    metrics.connectionTime = performance.now() - startTime

    if (onOptimizationComplete) {
      onOptimizationComplete(metrics)
    }

    console.log('🔧 Resource optimization completed:', metrics)

    return () => {
      // Cleanup logic if needed
    }
  }, [
    enablePreloading,
    enablePrefetching,
    enablePreconnecting,
    criticalResources,
    onOptimizationComplete,
    metrics
  ])

  return null
}

/**
 * HTTP cache header optimizer
 */
export function HTTPCacheOptimizer() {
  useEffect(() => {
    if (typeof window === 'undefined') return

    // Monitor cache performance
    const monitorCachePerformance = () => {
      const navigationEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]

      navigationEntries.forEach(entry => {
        console.log('[Cache Performance]', {
          transferSize: entry.transferSize,
          encodedBodySize: entry.encodedBodySize,
          decodedBodySize: entry.decodedBodySize,
          cacheHit: entry.transferSize === 0,
          loadTime: entry.loadEventEnd - entry.loadEventStart
        })

        // Report cache hits to analytics
        if (window.gtag && entry.transferSize === 0) {
          window.gtag('event', 'cache_hit', {
            resource_size: entry.decodedBodySize,
            load_time: entry.loadEventEnd - entry.loadEventStart
          })
        }
      })
    }

    // Monitor after page load
    if (document.readyState === 'complete') {
      monitorCachePerformance()
    } else {
      window.addEventListener('load', monitorCachePerformance)
      return () => window.removeEventListener('load', monitorCachePerformance)
    }
  }, [])

  return null
}

/**
 * Connection quality monitor
 */
export function ConnectionQualityMonitor() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('connection' in navigator)) return

    const connection = (navigator as any).connection

    const logConnectionInfo = () => {
      console.log('[Connection Quality]', {
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        downlinkMax: connection.downlinkMax,
        rtt: connection.rtt,
        saveData: connection.saveData,
        type: connection.type
      })

      // Adjust resource loading based on connection quality
      if (connection.saveData || connection.effectiveType === '2g') {
        // Disable non-essential resources on slow connections
        document.querySelectorAll('link[rel="prefetch"]').forEach(el => el.remove())
        document.querySelectorAll('link[rel="preload"][as="image"]').forEach(el => el.remove())

        console.log('📱 Optimized for slow connection - disabled prefetching')
      }

      // Report to analytics
      if (window.gtag) {
        window.gtag('event', 'connection_quality', {
          effective_type: connection.effectiveType,
          downlink: connection.downlink,
          save_data: connection.saveData
        })
      }
    }

    logConnectionInfo()

    // Monitor connection changes
    connection.addEventListener('change', logConnectionInfo)

    return () => {
      connection.removeEventListener('change', logConnectionInfo)
    }
  }, [])

  return null
}

/**
 * Resource loading priority manager
 */
export function ResourcePriorityManager() {
  useEffect(() => {
    if (typeof window === 'undefined') return

    const manageResourcePriority = () => {
      // Prioritize critical resources
      const criticalResources = document.querySelectorAll(`
        link[rel="preload"][as="font"],
        link[rel="preload"][href*="logo"],
        link[rel="preload"][href*="critical"]
      `)

      criticalResources.forEach(resource => {
        resource.setAttribute('fetchpriority', 'high')
      })

      // Deprioritize non-critical resources
      const nonCriticalResources = document.querySelectorAll(`
        link[rel="prefetch"],
        link[rel="preload"][as="script"]:not([href*="critical"]),
        link[rel="preload"][as="image"]:not([href*="logo"])
      `)

      nonCriticalResources.forEach(resource => {
        resource.setAttribute('fetchpriority', 'low')
      })

      console.log(`[Resource Priority] High: ${criticalResources.length}, Low: ${nonCriticalResources.length}`)
    }

    // Apply priority management after a delay
    setTimeout(manageResourcePriority, 100)
  }, [])

  return null
}

/**
 * Memory pressure handler
 */
export function MemoryPressureHandler() {
  useEffect(() => {
    if (typeof window === 'undefined') return

    const handleMemoryPressure = () => {
      // Monitor memory usage
      const memoryInfo = (performance as any).memory
      if (!memoryInfo) return

      const usedMemory = memoryInfo.usedJSHeapSize
      const totalMemory = memoryInfo.totalJSHeapSize
      const memoryUsage = (usedMemory / totalMemory) * 100

      console.log('[Memory Usage]', {
        used: `${(usedMemory / 1024 / 1024).toFixed(2)}MB`,
        total: `${(totalMemory / 1024 / 1024).toFixed(2)}MB`,
        percentage: `${memoryUsage.toFixed(1)}%`
      })

      // Take action if memory usage is high
      if (memoryUsage > 80) {
        // Clear non-essential resources
        document.querySelectorAll('link[rel="prefetch"]').forEach(el => el.remove())
        document.querySelectorAll('img[loading="lazy"]').forEach(img => {
          if (!img.getAttribute('fetchpriority')) {
            img.setAttribute('fetchpriority', 'low')
          }
        })

        // Force garbage collection if available
        if (window.gc) {
          window.gc()
        }

        console.log('🧹 Memory cleanup triggered - high usage detected')

        // Report to analytics
        if (window.gtag) {
          window.gtag('event', 'memory_cleanup', {
            memory_usage: Math.round(memoryUsage),
            cleanup_triggered: true
          })
        }
      }
    }

    // Check memory periodically
    const interval = setInterval(handleMemoryPressure, 30000) // Every 30 seconds

    return () => clearInterval(interval)
  }, [])

  return null
}

/**
 * Complete resource optimization suite
 */
export function CompleteResourceOptimization({
  enablePreloading = true,
  enablePrefetching = true,
  enablePreconnecting = true,
  criticalResources = []
}: ResourceOptimizerProps) {
  return (
    <>
      <ResourceOptimizer
        enablePreloading={enablePreloading}
        enablePrefetching={enablePrefetching}
        enablePreconnecting={enablePreconnecting}
        criticalResources={criticalResources}
      />
      <HTTPCacheOptimizer />
      <ConnectionQualityMonitor />
      <ResourcePriorityManager />
      <MemoryPressureHandler />
    </>
  )
}

declare global {
  interface Window {
    gtag?: (...args: any[]) => void
  }
  interface Performance {
    memory?: {
      usedJSHeapSize: number
      totalJSHeapSize: number
      jsHeapSizeLimit: number
    }
  }
}

export type {
  ResourceOptimizerProps,
  OptimizationMetrics
}