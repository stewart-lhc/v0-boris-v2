"use client"

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Activity, Zap, AlertTriangle, CheckCircle } from 'lucide-react'

interface Metric {
  name: string
  value: number
  rating: 'good' | 'needs-improvement' | 'poor'
  threshold: {
    good: number
    poor: number
  }
}

interface VitalsData {
  lcp: Metric | null
  fid: Metric | null
  cls: Metric | null
  fcp: Metric | null
  ttfb: Metric | null
}

export default function CoreWebVitalsMonitor() {
  const [vitals, setVitals] = useState<VitalsData>({
    lcp: null,
    fid: null,
    cls: null,
    fcp: null,
    ttfb: null,
  })
  const [isVisible, setIsVisible] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    // 监控Core Web Vitals
    const measureVitals = () => {
      if (typeof window === 'undefined' || !('performance' in window)) return

      // Largest Contentful Paint (LCP)
      const measureLCP = () => {
        new PerformanceObserver((entryList) => {
          const entries = entryList.getEntries()
          const lastEntry = entries[entries.length - 1]

          setVitals(prev => ({
            ...prev,
            lcp: {
              name: 'LCP',
              value: lastEntry.startTime,
              rating: lastEntry.startTime <= 2500 ? 'good' : lastEntry.startTime <= 4000 ? 'needs-improvement' : 'poor',
              threshold: { good: 2500, poor: 4000 }
            }
          }))
        }).observe({ entryTypes: ['largest-contentful-paint'] })
      }

      // First Input Delay (FID)
      const measureFID = () => {
        new PerformanceObserver((entryList) => {
          const entries = entryList.getEntries()
          entries.forEach((entry: any) => {
            setVitals(prev => ({
              ...prev,
              fid: {
                name: 'FID',
                value: entry.processingStart - entry.startTime,
                rating: entry.processingStart - entry.startTime <= 100 ? 'good' : entry.processingStart - entry.startTime <= 300 ? 'needs-improvement' : 'poor',
                threshold: { good: 100, poor: 300 }
              }
            }))
          })
        }).observe({ entryTypes: ['first-input'] })
      }

      // Cumulative Layout Shift (CLS)
      const measureCLS = () => {
        let clsValue = 0
        new PerformanceObserver((entryList) => {
          const entries = entryList.getEntries()
          entries.forEach((entry: any) => {
            if (!entry.hadRecentInput) {
              clsValue += entry.value
            }
          })

          setVitals(prev => ({
            ...prev,
            cls: {
              name: 'CLS',
              value: clsValue,
              rating: clsValue <= 0.1 ? 'good' : clsValue <= 0.25 ? 'needs-improvement' : 'poor',
              threshold: { good: 0.1, poor: 0.25 }
            }
          }))
        }).observe({ entryTypes: ['layout-shift'] })
      }

      // First Contentful Paint (FCP)
      const measureFCP = () => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
        const fcp = performance.getEntriesByName('first-contentful-paint')[0]

        if (fcp) {
          setVitals(prev => ({
            ...prev,
            fcp: {
              name: 'FCP',
              value: fcp.startTime,
              rating: fcp.startTime <= 1800 ? 'good' : fcp.startTime <= 3000 ? 'needs-improvement' : 'poor',
              threshold: { good: 1800, poor: 3000 }
            }
          }))
        }
      }

      // Time to First Byte (TTFB)
      const measureTTFB = () => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
        const ttfb = navigation.responseStart - navigation.requestStart

        setVitals(prev => ({
          ...prev,
          ttfb: {
            name: 'TTFB',
            value: ttfb,
            rating: ttfb <= 800 ? 'good' : ttfb <= 1800 ? 'needs-improvement' : 'poor',
            threshold: { good: 800, poor: 1800 }
          }
        }))
      }

      // 开始测量
      measureLCP()
      measureFID()
      measureCLS()
      measureFCP()
      measureTTFB()

      // 等待页面完全加载后再显示监控器
      setTimeout(() => setIsVisible(true), 2000)
    }

    // 延迟执行以确保页面加载完成
    setTimeout(measureVitals, 1000)
  }, [pathname])

  if (!isVisible || typeof window === 'undefined') return null

  const getIcon = (rating: string) => {
    switch (rating) {
      case 'good':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'needs-improvement':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />
      case 'poor':
        return <AlertTriangle className="w-4 h-4 text-red-500" />
      default:
        return <Activity className="w-4 h-4 text-gray-500" />
    }
  }

  const formatValue = (name: string, value: number) => {
    switch (name) {
      case 'CLS':
        return value.toFixed(3)
      case 'FID':
      case 'TTFB':
        return `${value.toFixed(0)}ms`
      case 'LCP':
      case 'FCP':
        return `${(value / 1000).toFixed(2)}s`
      default:
        return value.toString()
    }
  }

  const overallScore = Object.values(vitals).filter(v => v?.rating === 'good').length
  const totalMetrics = Object.values(vitals).filter(v => v !== null).length
  const scorePercentage = totalMetrics > 0 ? (overallScore / totalMetrics) * 100 : 0

  return (
    <div className="fixed bottom-4 left-4 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg p-4 w-80 z-50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
          <Zap className="w-4 h-4 text-blue-500" />
          Core Web Vitals
        </h3>
        <div className="text-xs font-medium" style={{ color: scorePercentage >= 80 ? '#10b981' : scorePercentage >= 60 ? '#f59e0b' : '#ef4444' }}>
          {Math.round(scorePercentage)}%
        </div>
      </div>

      <div className="space-y-2">
        {(Object.values(vitals) as Metric[]).filter(Boolean).map((metric) => (
          <div key={metric!.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              {getIcon(metric!.rating)}
              <span className="font-medium text-gray-700">{metric!.name}</span>
            </div>
            <div className="text-right">
              <div className="font-mono text-gray-900">{formatValue(metric!.name, metric!.value)}</div>
              <div className="text-gray-500">
                &lt;{metric!.threshold.good}{metric!.name === 'CLS' ? '' : 'ms'}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 pt-3 border-t border-gray-200">
        <div className="text-xs text-gray-600">
          <div>Path: {pathname}</div>
          <div>Device: {window.innerWidth > 768 ? 'Desktop' : 'Mobile'}</div>
          <div>Connection: {(navigator as any).connection?.effectiveType || 'Unknown'}</div>
        </div>
      </div>

      {/* 发送到分析服务 */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            // 将数据发送到分析服务
            if (typeof gtag !== 'undefined') {
              gtag('event', 'core_web_vitals', {
                lcp: ${vitals.lcp?.value || 0},
                fid: ${vitals.fid?.value || 0},
                cls: ${vitals.cls?.value || 0},
                fcp: ${vitals.fcp?.value || 0},
                ttfb: ${vitals.ttfb?.value || 0},
                page_path: "${pathname}"
              });
            }
          `
        }}
      />
    </div>
  )
}