import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db/prisma'
import {
  normalizeGpuName,
  extractVendor,
  createGpuId,
  extractGpuSeries,
  isIntegratedGpu,
  isMobileGpu,
  getGpuTier
} from '@/lib/utils/gpu-utils'
import type {
  GpuDetailResponse,
  LeaderboardEntry,
  ConfigBreakdown,
  PerformanceDistribution,
  RecentTest,
  MetricSummary
} from '@/lib/types/leaderboard'

/**
 * GET /api/leaderboard/[gpuId]
 *
 * Returns detailed performance data for a specific GPU
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { gpuId: string } }
) {
  try {
    const { gpuId } = params

    // Fetch all samples for GPUs matching this ID
    const allSamples = await prisma.sample.findMany({
      where: {
        adapterName: {
          not: ""
        }
      },
      select: {
        id: true,
        adapterName: true,
        api: true,
        backend: true,
        os: true,
        browserName: true,
        browserVersion: true,
        fps: true,
        fpsMin: true,
        fpsMax: true,
        frameTime: true,
        stability: true,
        presetName: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    })

    // Find samples matching this GPU ID
    const gpuSamples = allSamples.filter(sample => {
      if (!sample.adapterName) return false
      return createGpuId(sample.adapterName) === gpuId
    })

    if (gpuSamples.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'GPU not found',
          error: 'GPU_NOT_FOUND'
        },
        { status: 404 }
      )
    }

    const firstSample = gpuSamples[0]
    const gpuName = normalizeGpuName(firstSample.adapterName!)
    const vendor = extractVendor(firstSample.adapterName!)
    const series = extractGpuSeries(firstSample.adapterName!)
    const tier = getGpuTier(firstSample.adapterName!)
    const integrated = isIntegratedGpu(firstSample.adapterName!)
    const mobile = isMobileGpu(firstSample.adapterName!)

    // Calculate aggregate metrics
    const fpsSamples = gpuSamples.map(s => s.fps).sort((a, b) => a - b)
    const avgFps = fpsSamples.reduce((a, b) => a + b, 0) / fpsSamples.length
    const medianFps = fpsSamples[Math.floor(fpsSamples.length / 2)]
    const maxFps = Math.max(...fpsSamples)
    const minFps = Math.min(...fpsSamples)
    const p95Fps = fpsSamples[Math.floor(fpsSamples.length * 0.95)] || maxFps
    const p99Fps = fpsSamples[Math.floor(fpsSamples.length * 0.99)] || maxFps

    const avgStability = gpuSamples.reduce((sum, s) => sum + s.stability, 0) / gpuSamples.length
    const avgFrameTime = gpuSamples.reduce((sum, s) => sum + s.frameTime, 0) / gpuSamples.length

    // Breakdown by API
    const webgl2Samples = gpuSamples.filter(s => s.api === 'webgl2')
    const webgpuSamples = gpuSamples.filter(s => s.api === 'webgpu')

    const byApi = {
      webgl2: webgl2Samples.length > 0 ? calculateMetricSummary(webgl2Samples) : null,
      webgpu: webgpuSamples.length > 0 ? calculateMetricSummary(webgpuSamples) : null
    }

    // Breakdown by backend
    const byBackend: Record<string, MetricSummary> = {}
    const backendGroups = groupBy(gpuSamples, s => s.backend || 'Unknown')
    for (const [backend, samples] of Object.entries(backendGroups)) {
      byBackend[backend] = calculateMetricSummary(samples)
    }

    // Breakdown by OS
    const byOs: Record<string, MetricSummary> = {}
    const osGroups = groupBy(gpuSamples, s => s.os || 'Unknown')
    for (const [os, samples] of Object.entries(osGroups)) {
      byOs[os] = calculateMetricSummary(samples)
    }

    // Build main GPU entry
    const gpu: LeaderboardEntry = {
      id: gpuId,
      gpuName,
      vendor,
      series,
      tier,
      isIntegrated: integrated,
      isMobile: mobile,
      avgFps,
      medianFps,
      maxFps,
      minFps,
      p95Fps,
      p99Fps,
      avgStability,
      avgFrameTime,
      sampleCount: gpuSamples.length,
      firstTested: new Date(Math.min(...gpuSamples.map(s => s.createdAt.getTime()))),
      lastTested: new Date(Math.max(...gpuSamples.map(s => s.createdAt.getTime()))),
      byApi,
      byBackend,
      byOs,
      overallRank: 0 // Will be calculated with full leaderboard
    }

    // Build breakdown by configuration
    const breakdown: ConfigBreakdown = {
      api: Object.entries(byApi)
        .filter(([_, metrics]) => metrics !== null)
        .map(([name, metrics]) => ({
          name,
          metrics: metrics!
        })),
      backend: Object.entries(byBackend).map(([name, metrics]) => ({
        name,
        metrics
      })),
      os: Object.entries(byOs).map(([name, metrics]) => ({
        name,
        metrics
      })),
      browser: []
    }

    // Breakdown by browser
    const byBrowser: Record<string, MetricSummary> = {}
    const browserGroups = groupBy(
      gpuSamples,
      s => s.browserName ? `${s.browserName} ${s.browserVersion || ''}`.trim() : 'Unknown'
    )
    for (const [browser, samples] of Object.entries(browserGroups)) {
      byBrowser[browser] = calculateMetricSummary(samples)
    }
    breakdown.browser = Object.entries(byBrowser).map(([name, metrics]) => ({
      name,
      metrics
    }))

    // Calculate performance distribution
    const distribution: PerformanceDistribution = calculateDistribution(fpsSamples)

    // Get recent tests (last 10)
    const recentTests: RecentTest[] = gpuSamples.slice(0, 10).map(sample => ({
      id: sample.id,
      fps: sample.fps,
      stability: sample.stability,
      api: sample.api || 'Unknown',
      backend: sample.backend || 'Unknown',
      os: sample.os || 'Unknown',
      browser: sample.browserName ? `${sample.browserName} ${sample.browserVersion || ''}`.trim() : 'Unknown',
      presetName: sample.presetName || undefined,
      createdAt: sample.createdAt
    }))

    // Find similar GPUs (by performance range)
    const performanceRange = avgFps * 0.15 // ±15%
    const similarGpuSamples = allSamples.filter(sample => {
      if (!sample.adapterName) return false
      const sampleGpuId = createGpuId(sample.adapterName)
      // Different GPU, similar performance
      return sampleGpuId !== gpuId &&
        Math.abs(sample.fps - avgFps) <= performanceRange
    })

    // Group similar GPUs and aggregate
    const similarGpuGroups = new Map<string, typeof similarGpuSamples>()
    for (const sample of similarGpuSamples) {
      const sampleGpuId = createGpuId(sample.adapterName!)
      if (!similarGpuGroups.has(sampleGpuId)) {
        similarGpuGroups.set(sampleGpuId, [])
      }
      similarGpuGroups.get(sampleGpuId)!.push(sample)
    }

    const similarGpus: LeaderboardEntry[] = []
    for (const [similarGpuId, samples] of similarGpuGroups.entries()) {
      if (samples.length < 3) continue // Minimum samples for reliability

      const firstSample = samples[0]
      const similarGpuName = normalizeGpuName(firstSample.adapterName!)
      const similarVendor = extractVendor(firstSample.adapterName!)

      const fps = samples.map(s => s.fps).sort((a, b) => a - b)
      const similarAvgFps = fps.reduce((a, b) => a + b, 0) / fps.length

      similarGpus.push({
        id: similarGpuId,
        gpuName: similarGpuName,
        vendor: similarVendor,
        series: extractGpuSeries(firstSample.adapterName!),
        tier: getGpuTier(firstSample.adapterName!),
        isIntegrated: isIntegratedGpu(firstSample.adapterName!),
        isMobile: isMobileGpu(firstSample.adapterName!),
        avgFps: similarAvgFps,
        medianFps: fps[Math.floor(fps.length / 2)],
        maxFps: Math.max(...fps),
        minFps: Math.min(...fps),
        p95Fps: fps[Math.floor(fps.length * 0.95)] || Math.max(...fps),
        avgStability: samples.reduce((sum, s) => sum + s.stability, 0) / samples.length,
        avgFrameTime: samples.reduce((sum, s) => sum + s.frameTime, 0) / samples.length,
        sampleCount: samples.length,
        firstTested: new Date(Math.min(...samples.map(s => s.createdAt.getTime()))),
        lastTested: new Date(Math.max(...samples.map(s => s.createdAt.getTime()))),
        byApi: { webgl2: null, webgpu: null },
        byBackend: {},
        byOs: {},
        overallRank: 0
      })
    }

    // Sort similar GPUs by avgFps and take top 5
    similarGpus.sort((a, b) => Math.abs(b.avgFps - avgFps) - Math.abs(a.avgFps - avgFps))
    const topSimilarGpus = similarGpus.slice(0, 5)

    const response: GpuDetailResponse = {
      success: true,
      data: {
        gpu,
        breakdown,
        distribution,
        recentTests,
        similarGpus: topSimilarGpus
      },
      timestamp: new Date().toISOString()
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Error fetching GPU details:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch GPU details',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

/**
 * Helper: Calculate metric summary for a group of samples
 */
function calculateMetricSummary(samples: any[]): MetricSummary {
  const fps = samples.map(s => s.fps).sort((a, b) => a - b)
  const avgFps = fps.reduce((a, b) => a + b, 0) / fps.length
  const medianFps = fps[Math.floor(fps.length / 2)]
  const maxFps = Math.max(...fps)
  const minFps = Math.min(...fps)
  const avgStability = samples.reduce((sum, s) => sum + s.stability, 0) / samples.length

  return {
    avgFps,
    medianFps,
    maxFps,
    minFps,
    avgStability,
    sampleCount: samples.length
  }
}

/**
 * Helper: Calculate performance distribution
 */
function calculateDistribution(fpsSamples: number[]): PerformanceDistribution {
  const sorted = [...fpsSamples].sort((a, b) => a - b)
  const n = sorted.length

  // Calculate percentiles
  const percentiles = {
    p10: sorted[Math.floor(n * 0.10)],
    p25: sorted[Math.floor(n * 0.25)],
    p50: sorted[Math.floor(n * 0.50)],
    p75: sorted[Math.floor(n * 0.75)],
    p90: sorted[Math.floor(n * 0.90)],
    p95: sorted[Math.floor(n * 0.95)],
    p99: sorted[Math.floor(n * 0.99)]
  }

  // Calculate mean and standard deviation
  const mean = sorted.reduce((a, b) => a + b, 0) / n
  const variance = sorted.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n
  const stdDev = Math.sqrt(variance)

  // Create histogram bins (10 bins)
  const binCount = 10
  const min = sorted[0]
  const max = sorted[n - 1]
  const binSize = (max - min) / binCount

  const bins = Array.from({ length: binCount }, (_, i) => {
    const binMin = min + i * binSize
    const binMax = binMin + binSize
    const count = sorted.filter(val => val >= binMin && val < binMax).length
    return { min: binMin, max: binMax, count }
  })

  // Fix last bin to include max value
  bins[bins.length - 1].count = sorted.filter(val => val >= bins[bins.length - 1].min).length

  return {
    bins,
    percentiles,
    mean,
    stdDev
  }
}

/**
 * Helper: Group array by key function
 */
function groupBy<T>(arr: T[], keyFn: (item: T) => string): Record<string, T[]> {
  return arr.reduce((groups, item) => {
    const key = keyFn(item)
    if (!groups[key]) {
      groups[key] = []
    }
    groups[key].push(item)
    return groups
  }, {} as Record<string, T[]>)
}
