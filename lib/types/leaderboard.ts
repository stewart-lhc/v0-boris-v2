/**
 * Leaderboard Type Definitions
 *
 * TypeScript interfaces for GPU leaderboard data structures
 */

import type { GpuVendor } from '@/lib/utils/gpu-utils'

/**
 * Metric summary for a specific configuration (API, Backend, OS)
 */
export interface MetricSummary {
  avgFps: number
  medianFps?: number
  maxFps?: number
  minFps?: number
  avgStability?: number
  sampleCount: number
}

/**
 * Leaderboard entry representing aggregated GPU performance data
 */
export interface LeaderboardEntry {
  // Identity
  id: string                    // Unique GPU identifier
  gpuName: string              // Normalized GPU name
  vendor: GpuVendor            // GPU vendor (NVIDIA, AMD, etc.)
  series?: string              // GPU series (RTX 40 Series, etc.)
  tier?: string                // Performance tier (Entry, Mid, High, Enthusiast)
  isIntegrated: boolean        // Integrated vs discrete GPU
  isMobile: boolean            // Mobile/laptop variant

  // Aggregate Performance Metrics
  avgFps: number               // Average FPS across all samples
  medianFps: number            // Median FPS (robust to outliers)
  maxFps: number               // Best FPS recorded
  minFps: number               // Worst FPS recorded
  p95Fps: number               // 95th percentile FPS
  p99Fps?: number              // 99th percentile FPS

  avgStability: number         // Average stability score (0-100)
  avgFrameTime: number         // Average frame time (ms)

  // Sample Statistics
  sampleCount: number          // Number of benchmark samples
  firstTested: Date            // First test date
  lastTested: Date             // Most recent test date

  // Configuration Breakdown
  byApi: {
    webgl2: MetricSummary | null
    webgpu: MetricSummary | null
  }
  byBackend: Record<string, MetricSummary>
  byOs: Record<string, MetricSummary>

  // Rankings
  overallRank: number          // Global ranking
  vendorRank?: number          // Ranking within vendor category
  tierRank?: number            // Ranking within performance tier
}

/**
 * Query parameters for leaderboard API
 */
export interface LeaderboardQuery {
  // Filtering
  vendor?: GpuVendor[]         // Filter by vendors
  api?: ('webgl2' | 'webgpu')[] // Filter by API
  backend?: string[]           // Filter by backend
  os?: string[]                // Filter by OS
  tier?: string[]              // Filter by performance tier
  search?: string              // Fuzzy search on GPU name
  integrated?: boolean         // Filter integrated GPUs
  mobile?: boolean             // Filter mobile GPUs

  // Pagination
  page?: number                // Page number (1-indexed)
  limit?: number               // Results per page (max: 100)

  // Sorting
  sortBy?: 'avgFps' | 'medianFps' | 'maxFps' | 'stability' | 'sampleCount' | 'lastTested'
  sortOrder?: 'asc' | 'desc'

  // Data Filtering
  minSamples?: number          // Minimum sample count threshold
  dateRange?: '7d' | '30d' | '90d' | 'all'
}

/**
 * Pagination metadata
 */
export interface PaginationInfo {
  total: number                // Total number of entries
  page: number                 // Current page number
  limit: number                // Results per page
  pages: number                // Total number of pages
  hasNext: boolean             // Has next page
  hasPrev: boolean             // Has previous page
}

/**
 * Available filter options
 */
export interface FilterOptions {
  vendors: GpuVendor[]
  apis: string[]
  backends: string[]
  osOptions: string[]
  tiers: string[]
}

/**
 * Leaderboard statistics
 */
export interface LeaderboardStats {
  totalGpus: number            // Total unique GPUs
  totalTests: number           // Total benchmark samples
  lastUpdate: Date             // Last sample submission time
  avgFps: number               // Average FPS across all GPUs
  topGpu: string               // Top performing GPU name
}

/**
 * Leaderboard API response
 */
export interface LeaderboardResponse {
  success: boolean
  data: {
    entries: LeaderboardEntry[]
    pagination: PaginationInfo
    stats: LeaderboardStats
    filters: FilterOptions
  }
  timestamp: string
  cached?: boolean             // Response served from cache
}

/**
 * Performance distribution data
 */
export interface PerformanceDistribution {
  bins: {
    min: number
    max: number
    count: number
  }[]
  percentiles: {
    p10: number
    p25: number
    p50: number
    p75: number
    p90: number
    p95: number
    p99: number
  }
  mean: number
  stdDev: number
}

/**
 * Breakdown by configuration dimension
 */
export interface ConfigBreakdown {
  api: { name: string; metrics: MetricSummary }[]
  backend: { name: string; metrics: MetricSummary }[]
  os: { name: string; metrics: MetricSummary }[]
  browser: { name: string; metrics: MetricSummary }[]
}

/**
 * Recent test sample
 */
export interface RecentTest {
  id: string
  fps: number
  stability: number
  api: string
  backend: string
  os: string
  browser: string
  presetName?: string
  createdAt: Date
}

/**
 * GPU detail response
 */
export interface GpuDetailResponse {
  success: boolean
  data: {
    gpu: LeaderboardEntry
    breakdown: ConfigBreakdown
    distribution: PerformanceDistribution
    recentTests: RecentTest[]
    similarGpus: LeaderboardEntry[]
  }
  timestamp: string
}

/**
 * Comparison data for multiple GPUs
 */
export interface GpuComparison {
  gpus: LeaderboardEntry[]
  metrics: {
    name: string
    values: (number | string)[]
  }[]
}

/**
 * Chart data point
 */
export interface ChartDataPoint {
  label: string
  value: number
  color?: string
}

/**
 * Time series data point
 */
export interface TimeSeriesPoint {
  date: Date
  value: number
  label?: string
}

/**
 * Leaderboard table sort state
 */
export interface SortState {
  column: keyof LeaderboardEntry | null
  direction: 'asc' | 'desc'
}

/**
 * Active filter state
 */
export interface FilterState {
  vendors: Set<GpuVendor>
  apis: Set<'webgl2' | 'webgpu'>
  backends: Set<string>
  os: Set<string>
  tiers: Set<string>
  search: string
  integrated: boolean | null
  mobile: boolean | null
  minSamples: number
  dateRange: '7d' | '30d' | '90d' | 'all'
  performanceLevels?: Set<string>
  gpuSeries?: Set<string>
  architectures?: Set<string>
  marketSegments?: Set<string>
  minFps?: number
}

/**
 * SIMPLIFIED Active filter state (GPU + Search only)
 */
export interface SimpleFilterState {
  vendor: GpuVendor | 'all'
  search: string
}

// ========================================
// Individual Sample Leaderboard Types
// ========================================

/**
 * Device type for leaderboard filtering
 */
export type DeviceType = 'phone' | 'pc'

/**
 * Valid preset names (URL-safe format)
 */
export type PresetName = 'ultralow' | 'low' | 'balanced' | 'high' | 'veryhigh' | 'extreme' | 'insane'

/**
 * Individual sample entry for leaderboard
 * Represents a single benchmark submission
 */
export interface SampleLeaderboardEntry {
  // Identity
  id: string                    // Sample ID
  userId: string                // User ID (sessionId)
  userIdShort: string           // Last 10 characters of userId
  rank: number                  // Ranking position

  // Performance Metrics
  fps: number                   // Average FPS for this GPU
  fpsMin: number
  fpsMax: number
  frameTime: number
  stability: number

  // GPU Info
  gpuName: string              // Normalized GPU name
  vendor: GpuVendor
  sampleCount?: number          // Number of samples for this GPU

  // Environment
  api: string                  // webgl2 | webgpu
  backend?: string             // D3D12, Metal, Vulkan, etc.
  os?: string
  browserName?: string

  // Preset & Device
  preset: string               // Preset name
  deviceType: DeviceType       // phone | pc

  // Fair Competition (公平竞争)
  detectedTier?: string        // GPU tier: Entry | Mid-Range | High-End | Enthusiast | Unknown
  isRelevantForPreset?: boolean // Whether GPU tier matches preset difficulty

  // Timestamp
  createdAt: Date
}

/**
 * Query parameters for sample leaderboard API
 */
export interface SampleLeaderboardQuery {
  // Required filters
  preset: PresetName
  deviceType: DeviceType

  // Optional filters
  vendor?: GpuVendor[]
  api?: ('webgl2' | 'webgpu')[]
  search?: string              // Search in GPU name

  // Pagination
  page?: number                // Page number (1-indexed)
  limit?: number               // Results per page (default: 10)

  // Sorting
  sortBy?: 'fps' | 'stability' | 'createdAt'
  sortOrder?: 'asc' | 'desc'
}

/**
 * Sample leaderboard API response
 */
export interface SampleLeaderboardResponse {
  success: boolean
  data: {
    entries: SampleLeaderboardEntry[]
    pagination: PaginationInfo
    stats: SampleLeaderboardStats
    filters: {
      preset: string
      deviceType: DeviceType
      vendors: GpuVendor[]
      apis: string[]
      showAll?: boolean          // Whether showing all samples or only fair competition
    }
  }
  timestamp: string
}

/**
 * Statistics for sample leaderboard
 */
export interface SampleLeaderboardStats {
  totalSubmissions: number     // Total samples in this preset+device combination
  topFps: number               // Highest FPS in leaderboard
  avgFps: number               // Average FPS
  topGpu: string               // GPU with highest FPS
  lastUpdate: Date             // Most recent submission
}
