import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db/prisma'
import {
  normalizeGpuName,
  extractVendor,
  createGpuId,
  extractGpuSeries,
  isIntegratedGpu,
  isMobileGpu,
  getGpuTier,
  type GpuVendor
} from '@/lib/utils/gpu-utils'
import {
  normalizeGpuNameWithFallback,
  createEnhancedGpuId
} from '@/lib/utils/enhanced-gpu-utils'
import type {
  LeaderboardEntry,
  LeaderboardQuery,
  LeaderboardResponse,
  MetricSummary
} from '@/lib/types/leaderboard'

// Force dynamic rendering (uses request.url)
export const dynamic = 'force-dynamic'

// Cache for 10 minutes (排行榜数据不需要实时更新)
const CACHE_TTL = 10 * 60 * 1000
let cachedData: { data: LeaderboardResponse; timestamp: number } | null = null

/**
 * GET /api/leaderboard
 *
 * Returns aggregated GPU performance leaderboard with filtering and sorting
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Parse query parameters
    const query: LeaderboardQuery = {
      vendor: searchParams.get('vendor')?.split(',') as GpuVendor[] | undefined,
      api: searchParams.get('api')?.split(',') as ('webgl2' | 'webgpu')[] | undefined,
      backend: searchParams.get('backend')?.split(','),
      os: searchParams.get('os')?.split(','),
      tier: searchParams.get('tier')?.split(','),
      search: searchParams.get('search') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: Math.min(parseInt(searchParams.get('limit') || '50'), 100),
      sortBy: (searchParams.get('sortBy') as any) || 'avgFps',
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
      minSamples: parseInt(searchParams.get('minSamples') || '2'),
      dateRange: (searchParams.get('dateRange') as any) || 'all'
    }

    // Check cache
    if (cachedData && Date.now() - cachedData.timestamp < CACHE_TTL) {
      // Apply client-side filtering and pagination if needed
      return NextResponse.json({
        ...cachedData.data,
        cached: true
      })
    }

    // Calculate date range filter
    let dateFilter = {}
    if (query.dateRange !== 'all') {
      const daysAgo = query.dateRange === '7d' ? 7 : query.dateRange === '30d' ? 30 : 90
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - daysAgo)
      dateFilter = { createdAt: { gte: cutoffDate } }
    }

    // Build Prisma where clause
    const where: any = {
      ...dateFilter,
      // Filter by API if specified
      ...(query.api && query.api.length > 0 && { api: { in: query.api } }),
      // Filter by backend if specified
      ...(query.backend && query.backend.length > 0 && { backend: { in: query.backend } }),
      // Filter by OS if specified
      ...(query.os && query.os.length > 0 && { os: { in: query.os } })
    }

    // Fetch all samples matching filters
    const samples = await prisma.sample.findMany({
      where,
      select: {
        adapterName: true,
        api: true,
        backend: true,
        os: true,
        browserName: true,
        fps: true,
        fpsMin: true,
        fpsMax: true,
        frameTime: true,
        stability: true,
        presetName: true,
        createdAt: true,
        // Enhanced GPU fields for ANGLE fallback
        gpu: true,
        glUnmaskedRenderer: true,
        glRenderer: true,
        wgpuAdapterDescription: true,
        webglRenderer: true
      },
      orderBy: { createdAt: 'desc' }
    })

    // Group samples by enhanced normalized GPU name
    const gpuGroups = new Map<string, typeof samples>()

    for (const sample of samples) {
      // Use enhanced normalization with fallback fields
      const normalizedName = normalizeGpuNameWithFallback(sample.adapterName, {
        gpu: sample.gpu,
        glUnmaskedRenderer: sample.glUnmaskedRenderer,
        glRenderer: sample.glRenderer,
        wgpuAdapterDescription: sample.wgpuAdapterDescription,
        webglRenderer: sample.webglRenderer
      })

      const gpuId = createEnhancedGpuId(sample.adapterName, {
        gpu: sample.gpu,
        glUnmaskedRenderer: sample.glUnmaskedRenderer,
        glRenderer: sample.glRenderer,
        wgpuAdapterDescription: sample.wgpuAdapterDescription,
        webglRenderer: sample.webglRenderer
      })

      if (!gpuGroups.has(gpuId)) {
        gpuGroups.set(gpuId, [])
      }
      gpuGroups.get(gpuId)!.push(sample)
    }

    // Aggregate metrics for each GPU
    const leaderboardEntries: LeaderboardEntry[] = []

    for (const [gpuId, gpuSamples] of gpuGroups.entries()) {
      if (gpuSamples.length < (query.minSamples || 1)) continue

      const firstSample = gpuSamples[0]

      // Use enhanced normalization for getting the best GPU name
      const bestGpuName = normalizeGpuNameWithFallback(firstSample.adapterName, {
        gpu: firstSample.gpu,
        glUnmaskedRenderer: firstSample.glUnmaskedRenderer,
        glRenderer: firstSample.glRenderer,
        wgpuAdapterDescription: firstSample.wgpuAdapterDescription,
        webglRenderer: firstSample.webglRenderer
      })

      const vendor = extractVendor(bestGpuName)

      // Apply vendor filter
      if (query.vendor && query.vendor.length > 0 && !query.vendor.includes(vendor)) {
        continue
      }

      // Apply search filter
      if (query.search && !bestGpuName.toLowerCase().includes(query.search.toLowerCase())) {
        continue
      }

      const series = extractGpuSeries(bestGpuName)
      const tier = getGpuTier(bestGpuName)
      const integrated = isIntegratedGpu(bestGpuName)
      const mobile = isMobileGpu(bestGpuName)

      // Apply tier filter
      if (query.tier && query.tier.length > 0 && !query.tier.includes(tier)) {
        continue
      }

      // Calculate aggregate metrics
      const fpsSamples = gpuSamples.map(s => s.fps).sort((a, b) => a - b)
      const avgFps = fpsSamples.reduce((a, b) => a + b, 0) / fpsSamples.length
      const medianFps = fpsSamples[Math.floor(fpsSamples.length / 2)]
      const maxFps = Math.max(...fpsSamples)
      const minFps = Math.min(...fpsSamples)
      const p95Index = Math.floor(fpsSamples.length * 0.95)
      const p95Fps = fpsSamples[p95Index] || maxFps
      const p99Index = Math.floor(fpsSamples.length * 0.99)
      const p99Fps = fpsSamples[p99Index] || maxFps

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

      leaderboardEntries.push({
        id: gpuId,
        gpuName: bestGpuName,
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
        overallRank: 0 // Will be calculated after sorting
      })
    }

    // Sort entries
    const sortKey = query.sortBy || 'avgFps'
    const sortOrder = query.sortOrder || 'desc'

    leaderboardEntries.sort((a, b) => {
      const aVal = a[sortKey as keyof LeaderboardEntry] as number
      const bVal = b[sortKey as keyof LeaderboardEntry] as number

      if (sortOrder === 'desc') {
        return bVal - aVal
      } else {
        return aVal - bVal
      }
    })

    // Assign overall ranks
    leaderboardEntries.forEach((entry, index) => {
      entry.overallRank = index + 1
    })

    // Assign vendor ranks
    const byVendor = groupBy(leaderboardEntries, e => e.vendor)
    for (const vendorEntries of Object.values(byVendor)) {
      vendorEntries.forEach((entry, index) => {
        entry.vendorRank = index + 1
      })
    }

    // Calculate pagination
    const page = query.page || 1
    const limit = query.limit || 50
    const total = leaderboardEntries.length
    const pages = Math.ceil(total / limit)
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit

    const paginatedEntries = leaderboardEntries.slice(startIndex, endIndex)

    // Calculate stats
    const stats = {
      totalGpus: leaderboardEntries.length,
      totalTests: samples.length,
      lastUpdate: samples.length > 0 ? samples[0].createdAt : new Date(),
      avgFps: leaderboardEntries.reduce((sum, e) => sum + e.avgFps, 0) / leaderboardEntries.length || 0,
      topGpu: leaderboardEntries[0]?.gpuName || 'N/A'
    }

    // Get available filter options
    const vendors = Array.from(new Set(leaderboardEntries.map(e => e.vendor)))
    const apis = Array.from(new Set(samples.map(s => s.api).filter(Boolean))) as string[]
    const backends = Array.from(new Set(samples.map(s => s.backend).filter(Boolean))) as string[]
    const osOptions = Array.from(new Set(samples.map(s => s.os).filter(Boolean))) as string[]
    const tiers = Array.from(new Set(leaderboardEntries.map(e => e.tier).filter(Boolean))) as string[]

    const response: LeaderboardResponse = {
      success: true,
      data: {
        entries: paginatedEntries,
        pagination: {
          total,
          page,
          limit,
          pages,
          hasNext: page < pages,
          hasPrev: page > 1
        },
        stats,
        filters: {
          vendors: vendors as GpuVendor[],
          apis,
          backends,
          osOptions,
          tiers
        }
      },
      timestamp: new Date().toISOString(),
      cached: false
    }

    // Cache the response
    cachedData = {
      data: response,
      timestamp: Date.now()
    }

    return NextResponse.json(response, {
      headers: {
        // 10分钟边缘缓存 + 5分钟 stale-while-revalidate
        'Cache-Control': 'public, max-age=600, s-maxage=600, stale-while-revalidate=300',
        'Vercel-CDN-Cache-Control': 'public, max-age=600, stale-while-revalidate=300',
      }
    })

  } catch (error) {
    console.error('Error fetching leaderboard:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch leaderboard data',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      {
        status: 500,
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        }
      }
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
