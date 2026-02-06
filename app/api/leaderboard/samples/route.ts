import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db/prisma'
import {
  normalizeGpuName,
  extractVendor,
  type GpuVendor
} from '@/lib/utils/gpu-utils'
import {
  getDeviceTypeFromSample,
  denormalizePresetName,
  getPresetNameQueryVariants,
  type DeviceType
} from '@/lib/utils/device-detection'
import {
  isPresetRelevantForTier,
  type GpuTier,
  type DeviceType as TierDeviceType
} from '@/lib/config/preset-tier-mapping'
import type {
  SampleLeaderboardEntry,
  SampleLeaderboardQuery,
  SampleLeaderboardResponse,
  SampleLeaderboardStats
} from '@/lib/types/leaderboard'

// Force dynamic rendering (uses request.url)
export const dynamic = 'force-dynamic'

// Cache for 5 minutes (sample leaderboard 数据更新频率适中)
const CACHE_TTL = 5 * 60 * 1000
const cache = new Map<string, { data: SampleLeaderboardResponse; timestamp: number }>()

/**
 * GET /api/leaderboard/samples
 *
 * Returns individual sample rankings filtered by preset and device type
 * Each entry represents a single benchmark submission
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Parse required parameters
    const presetParam = searchParams.get('preset')
    const deviceTypeParam = searchParams.get('deviceType')

    if (!presetParam || !deviceTypeParam) {
      return NextResponse.json(
        {
          success: false,
          message: 'Missing required parameters: preset and deviceType',
          timestamp: new Date().toISOString()
        },
        { status: 400 }
      )
    }

    // Validate device type
    if (deviceTypeParam !== 'phone' && deviceTypeParam !== 'pc') {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid deviceType. Must be "phone" or "pc"',
          timestamp: new Date().toISOString()
        },
        { status: 400 }
      )
    }

    // Parse query parameters
    const query: SampleLeaderboardQuery = {
      preset: presetParam.toLowerCase() as any,
      deviceType: deviceTypeParam as DeviceType,
      vendor: searchParams.get('vendor')?.split(',') as GpuVendor[] | undefined,
      api: searchParams.get('api')?.split(',') as ('webgl2' | 'webgpu')[] | undefined,
      search: searchParams.get('search') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: Math.min(parseInt(searchParams.get('limit') || '10'), 50),
      sortBy: (searchParams.get('sortBy') as any) || 'fps',
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc'
    }

    // Fair competition filter: default to showing only relevant samples
    const showAll = searchParams.get('showAll') === 'true'

    // Check cache (include showAll in cache key)
    const cacheKey = JSON.stringify({ ...query, showAll })
    const cached = cache.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return NextResponse.json({
        ...cached.data,
        cached: true
      })
    }

    // Normalize preset name for database query
    const displayPresetName = denormalizePresetName(query.preset)
    const presetNameVariants = getPresetNameQueryVariants(query.preset)

    // Build Prisma where clause
    // NOTE: For phone queries, we DON'T filter by isRelevantForPreset in DB
    // because it was calculated with PC rules. We'll apply phone-specific rules later.
    const isPhoneQuery = query.deviceType === 'phone'
    const where: any = {
      // Preset filter only
      presetName: { in: presetNameVariants },

      // Fair competition filter:
      // - For PC: use stored isRelevantForPreset (calculated at submission time)
      // - For Phone: don't filter here, apply phone-specific rules later
      ...(showAll || isPhoneQuery ? {} : { isRelevantForPreset: true }),

      // Optional API filter
      ...(query.api && query.api.length > 0 && { api: { in: query.api } })
    }

    // Fetch all samples matching the preset
    const samples = await prisma.sample.findMany({
      where,
      select: {
        id: true,
        sessionId: true,
        fps: true,
        fpsMin: true,
        fpsMax: true,
        frameTime: true,
        stability: true,
        adapterName: true,
        gpu: true,
        api: true,
        backend: true,
        os: true,
        browserName: true,
        presetName: true,
        userAgent: true,
        screenWidth: true,
        screenHeight: true,
        pixelRatio: true,
        createdAt: true,
        // Fair competition fields
        detectedTier: true,
        isRelevantForPreset: true
      },
      orderBy: { createdAt: 'desc' } // Get recent samples first, we'll sort by GPU average later
    })

    // Filter by device type and apply additional filters
    const filteredSamples = samples.filter(sample => {
      // Device type filter
      const deviceType = getDeviceTypeFromSample(sample)
      if (deviceType !== query.deviceType) {
        return false
      }

      // Fair competition filter with device-specific rules
      // Phone uses relaxed rules, PC uses strict rules (already filtered in DB query)
      if (!showAll && isPhoneQuery) {
        const gpuTier = (sample.detectedTier || 'Unknown') as GpuTier
        const isRelevant = isPresetRelevantForTier(
          sample.presetName,
          gpuTier,
          'phone' as TierDeviceType
        )
        if (!isRelevant) {
          return false
        }
      }

      // Vendor filter
      if (query.vendor && query.vendor.length > 0) {
        const vendor = extractVendor(sample.adapterName || sample.gpu)
        if (!query.vendor.includes(vendor)) {
          return false
        }
      }

      // Search filter
      if (query.search) {
        const gpuName = normalizeGpuName(sample.adapterName || sample.gpu)
        if (!gpuName.toLowerCase().includes(query.search.toLowerCase())) {
          return false
        }
      }

      return true
    })

    // Sort individual samples directly by FPS (no aggregation - each GPU ID ranked individually)
    const sortedSamples = [...filteredSamples].sort((a, b) => b.fps - a.fps)

    // Convert to leaderboard entries with ranking based on individual sample performance
    const entries: SampleLeaderboardEntry[] = sortedSamples.map((sample, index) => {
      // Generate user ID - use sessionId if available, otherwise create anonymous ID
      const userId = sample.sessionId || `anon_${sample.id.substring(0, 8)}`
      const userIdShort = userId.slice(-10)

      // Calculate isRelevantForPreset based on device type
      // For phone queries, use phone-specific rules; for PC, use stored value
      const gpuTier = (sample.detectedTier || 'Unknown') as GpuTier
      const calculatedIsRelevant = isPhoneQuery
        ? isPresetRelevantForTier(sample.presetName, gpuTier, 'phone' as TierDeviceType)
        : (sample.isRelevantForPreset ?? true)

      return {
        id: sample.id,
        userId,
        userIdShort,
        rank: index + 1,
        fps: sample.fps, // Use individual sample FPS
        fpsMin: sample.fpsMin,
        fpsMax: sample.fpsMax,
        frameTime: sample.frameTime,
        stability: sample.stability,
        gpuName: normalizeGpuName(sample.adapterName || sample.gpu), // Normalize display name
        vendor: extractVendor(sample.gpu || sample.adapterName || ''),
        api: sample.api || 'unknown',
        backend: sample.backend || undefined,
        os: sample.os || undefined,
        browserName: sample.browserName || undefined,
        preset: sample.presetName || displayPresetName,
        deviceType: query.deviceType,
        createdAt: sample.createdAt,
        sampleCount: 1, // Individual sample, not aggregated
        // Fair competition info (device-specific)
        detectedTier: sample.detectedTier || undefined,
        isRelevantForPreset: calculatedIsRelevant
      }
    })

    // Calculate pagination
    const page = query.page || 1
    const limit = query.limit || 10
    const total = entries.length
    const pages = Math.ceil(total / limit)
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit

    const paginatedEntries = entries.slice(startIndex, endIndex)

    // Calculate stats (individual samples)
    const stats: SampleLeaderboardStats = {
      totalSubmissions: total,
      topFps: entries.length > 0 ? entries[0].fps : 0,
      avgFps: entries.length > 0
        ? entries.reduce((sum, e) => sum + e.fps, 0) / entries.length
        : 0,
      topGpu: entries.length > 0 ? entries[0].gpuName : 'N/A',
      lastUpdate: entries.length > 0
        ? entries.reduce((latest, e) => e.createdAt > latest ? e.createdAt : latest, entries[0].createdAt)
        : new Date()
    }

    // Get available filter options
    const vendors = Array.from(new Set(entries.map(e => e.vendor)))
    const apis = Array.from(new Set(samples.map(s => s.api).filter(Boolean))) as string[]

    const response: SampleLeaderboardResponse = {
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
          preset: displayPresetName,
          deviceType: query.deviceType,
          vendors: vendors as GpuVendor[],
          apis,
          showAll // Include fair competition filter status
        }
      },
      timestamp: new Date().toISOString()
    }

    // Cache the response
    cache.set(cacheKey, {
      data: response,
      timestamp: Date.now()
    })

    // Clean old cache entries (keep last 100)
    if (cache.size > 100) {
      const entries = Array.from(cache.entries())
      entries.sort((a, b) => b[1].timestamp - a[1].timestamp)
      cache.clear()
      entries.slice(0, 100).forEach(([key, value]) => cache.set(key, value))
    }

    return NextResponse.json(response, {
      headers: {
        // 5分钟边缘缓存 + 2分钟 stale-while-revalidate
        'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=120',
        'Vercel-CDN-Cache-Control': 'public, max-age=300, stale-while-revalidate=120',
      }
    })

  } catch (error) {
    console.error('Error fetching sample leaderboard:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch leaderboard data',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}
