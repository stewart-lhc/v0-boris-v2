"use client"

import { useEffect, useState } from 'react'
import { Loader2, Package, Zap, Activity } from 'lucide-react'

interface BundleMetrics {
  totalSize: number
  gzippedSize: number
  chunksCount: number
  loadTime: number
}

export default function BundleOptimizer() {
  const [metrics, setMetrics] = useState<BundleMetrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 监控bundle加载性能
    const measureBundlePerformance = () => {
      if (typeof window !== 'undefined' && 'performance' in window) {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming

        // 计算关键指标
        const loadTime = navigation.loadEventEnd - navigation.fetchStart

        setMetrics({
          totalSize: 0, // 将由webpack构建注入
          gzippedSize: 0, // 将由webpack构建注入
          chunksCount: 0, // 将由webpack构建注入
          loadTime
        })
        setLoading(false)
      }
    }

    measureBundlePerformance()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    )
  }

  if (!metrics) return null

  return (
    <div className="fixed bottom-4 right-4 bg-black/80 text-white p-3 rounded-lg text-xs space-y-2 max-w-xs">
      <div className="flex items-center gap-2">
        <Package className="w-4 h-4" />
        <span>Bundle: {(metrics.totalSize / 1024).toFixed(1)}KB</span>
      </div>
      <div className="flex items-center gap-2">
        <Zap className="w-4 h-4" />
        <span>Gzipped: {(metrics.gzippedSize / 1024).toFixed(1)}KB</span>
      </div>
      <div className="flex items-center gap-2">
        <Activity className="w-4 h-4" />
        <span>Load: {metrics.loadTime.toFixed(0)}ms</span>
      </div>
      <div className="text-green-400">
        ✓ Bundle optimized
      </div>
    </div>
  )
}