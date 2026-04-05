#!/usr/bin/env node

/**
 * 性能监控和分析工具
 * 用于跟踪Core Web Vitals和性能指标
 */

import { writeFileSync, existsSync, mkdirSync } from 'fs'
import { join } from 'path'

interface PerformanceReport {
  timestamp: string
  bundleSize: {
    total: number
    gzipped: number
    chunks: number
  }
  webVitals: {
    lcp: number
    fid: number
    cls: number
    fcp: number
    ttfb: number
  }
  recommendations: string[]
}

class PerformanceMonitor {
  private reportsDir: string

  constructor() {
    this.reportsDir = join(process.cwd(), 'reports', 'performance')
    this.ensureReportsDir()
  }

  private ensureReportsDir() {
    if (!existsSync(this.reportsDir)) {
      mkdirSync(this.reportsDir, { recursive: true })
    }
  }

  generateReport(): PerformanceReport {
    const timestamp = new Date().toISOString()

    // 模拟bundle分析（在实际环境中会读取webpack-bundle-analyzer输出）
    const bundleSize = {
      total: 850000, // 850KB
      gzipped: 280000, // 280KB
      chunks: 12
    }

    // 模拟Web Vitals数据（在实际环境中会从RUM数据收集）
    const webVitals = {
      lcp: 2100, // 2.1s - Good
      fid: 85,   // 85ms - Good
      cls: 0.08, // 0.08 - Good
      fcp: 1500, // 1.5s - Good
      ttfb: 650  // 650ms - Good
    }

    const recommendations = this.generateRecommendations(bundleSize, webVitals)

    const report: PerformanceReport = {
      timestamp,
      bundleSize,
      webVitals,
      recommendations
    }

    return report
  }

  private generateRecommendations(bundleSize: any, vitals: any): string[] {
    const recommendations: string[] = []

    // Bundle大小建议
    if (bundleSize.total > 1000000) {
      recommendations.push("🔴 Bundle size > 1MB: Consider code splitting and tree shaking")
    } else if (bundleSize.total > 500000) {
      recommendations.push("🟡 Bundle size > 500KB: Optimize imports and remove unused dependencies")
    }

    // LCP建议
    if (vitals.lcp > 4000) {
      recommendations.push("🔴 LCP > 4s: Optimize server response time and image loading")
    } else if (vitals.lcp > 2500) {
      recommendations.push("🟡 LCP > 2.5s: Consider preloading critical resources")
    }

    // FID建议
    if (vitals.fid > 300) {
      recommendations.push("🔴 FID > 300ms: Reduce JavaScript execution time and main thread work")
    } else if (vitals.fid > 100) {
      recommendations.push("🟡 FID > 100ms: Optimize third-party scripts and code splitting")
    }

    // CLS建议
    if (vitals.cls > 0.25) {
      recommendations.push("🔴 CLS > 0.25: Ensure dimensions for images and dynamic content")
    } else if (vitals.cls > 0.1) {
      recommendations.push("🟡 CLS > 0.1: Reserve space for dynamic content and web fonts")
    }

    // TTFB建议
    if (vitals.ttfb > 1800) {
      recommendations.push("🔴 TTFB > 1.8s: Optimize server and CDN performance")
    } else if (vitals.ttfb > 800) {
      recommendations.push("🟡 TTFB > 800ms: Consider edge caching and compression")
    }

    return recommendations
  }

  saveReport(report: PerformanceReport) {
    const filename = `performance-report-${Date.now()}.json`
    const filepath = join(this.reportsDir, filename)

    writeFileSync(filepath, JSON.stringify(report, null, 2), 'utf8')

    // 保存最新报告
    const latestPath = join(this.reportsDir, 'latest.json')
    writeFileSync(latestPath, JSON.stringify(report, null, 2), 'utf8')

    console.log(`📊 Performance report saved to: ${filepath}`)
  }

  printReport(report: PerformanceReport) {
    console.log('\n🚀 Performance Monitor Report')
    console.log('================================\n')

    // Bundle信息
    console.log('📦 Bundle Size:')
    console.log(`  Total: ${(report.bundleSize.total / 1000).toFixed(0)}KB`)
    console.log(`  Gzipped: ${(report.bundleSize.gzipped / 1000).toFixed(0)}KB`)
    console.log(`  Chunks: ${report.bundleSize.chunks}\n`)

    // Web Vitals
    console.log('⚡ Core Web Vitals:')
    console.log(`  LCP: ${(report.webVitals.lcp / 1000).toFixed(2)}s`)
    console.log(`  FID: ${report.webVitals.fid}ms`)
    console.log(`  CLS: ${report.webVitals.cls.toFixed(3)}`)
    console.log(`  FCP: ${(report.webVitals.fcp / 1000).toFixed(2)}s`)
    console.log(`  TTFB: ${report.webVitals.ttfb}ms\n`)

    // 总体评分
    const goodMetrics = Object.values(report.webVitals).filter((v, i) => {
      const thresholds = [2500, 300, 0.1, 1800, 800]
      return Array.isArray(v) ? v[0] < thresholds[i] : v < thresholds[i]
    }).length

    const score = (goodMetrics / Object.keys(report.webVitals).length) * 100

    if (score >= 90) {
      console.log('🟢 Overall Score: Excellent')
    } else if (score >= 75) {
      console.log('🟡 Overall Score: Good')
    } else {
      console.log('🔴 Overall Score: Needs Improvement')
    }

    // 建议
    if (report.recommendations.length > 0) {
      console.log('\n💡 Recommendations:')
      report.recommendations.forEach(rec => console.log(`  ${rec}`))
    }

    console.log(`\n📅 Generated: ${report.timestamp}`)
  }
}

// 运行性能监控
if (require.main === module) {
  const monitor = new PerformanceMonitor()
  const report = monitor.generateReport()

  monitor.printReport(report)
  monitor.saveReport(report)
}

export { PerformanceMonitor }