/**
 * Data Export Utilities for Volume Shader Benchmark
 * Handles CSV and JSON export functionality with privacy-first approach
 */

export interface BenchmarkMetrics {
  fps: number
  frameTime: number
  fpsMin: number
  fpsMax: number
  duration: number // seconds
  stability: number // calculated metric
}

export interface RenderConfig {
  kernelIterations: number
  stepSize: number
  resolutionScale: number
  zoom: number
  presetName?: string
}

export interface SystemInfo {
  gpu: string
  userAgent: string
  screen: {
    width: number
    height: number
    pixelRatio: number
  }
  webgl: {
    version: string
    vendor?: string
    renderer?: string
    maxTextureSize?: number
    extensions?: string[]
  }
  timestamp: string
}

export interface AdapterSnapshot {
  id: string
  metrics: BenchmarkMetrics
  config: RenderConfig
  system: SystemInfo
  notes?: string
}

/**
 * Flatten nested objects for CSV export
 * Converts nested properties to dot notation (e.g., "system.gpu")
 */
export function flattenObject(obj: Record<string, any>, prefix = ''): Record<string, any> {
  const flattened: Record<string, any> = {}

  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key

    if (value === null || value === undefined) {
      flattened[newKey] = ''
    } else if (Array.isArray(value)) {
      // Convert arrays to comma-separated strings
      flattened[newKey] = value.join(', ')
    } else if (typeof value === 'object') {
      // Recursively flatten nested objects
      Object.assign(flattened, flattenObject(value, newKey))
    } else {
      flattened[newKey] = value
    }
  }

  return flattened
}

/**
 * Convert data to CSV format
 */
export function exportToCSV(data: AdapterSnapshot): string {
  const flattened = flattenObject(data)

  // Define column order for better readability
  const orderedColumns = [
    'id',
    'metrics.fps',
    'metrics.frameTime',
    'metrics.fpsMin',
    'metrics.fpsMax',
    'metrics.duration',
    'metrics.stability',
    'config.kernelIterations',
    'config.stepSize',
    'config.resolutionScale',
    'config.zoom',
    'config.presetName',
    'system.gpu',
    'system.userAgent',
    'system.screen.width',
    'system.screen.height',
    'system.screen.pixelRatio',
    'system.webgl.version',
    'system.webgl.vendor',
    'system.webgl.renderer',
    'system.webgl.maxTextureSize',
    'system.webgl.extensions',
    'system.timestamp',
    'notes'
  ]

  // Create header row
  const headers = orderedColumns.filter(col => col in flattened)
  const headerRow = headers.join(',')

  // Create data row with proper CSV escaping
  const dataRow = headers.map(header => {
    const value = flattened[header]
    const stringValue = String(value || '')

    // Escape values containing commas, quotes, or newlines
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`
    }

    return stringValue
  }).join(',')

  return `${headerRow}\n${dataRow}`
}

/**
 * Export data as formatted JSON
 */
export function exportToJSON(data: AdapterSnapshot): string {
  return JSON.stringify(data, null, 2)
}

/**
 * Calculate stability metric from FPS data
 */
export function calculateStability(fpsMin: number, fpsMax: number, fpsAvg: number): number {
  if (fpsMax === 0 || fpsAvg === 0) return 0

  const fpsRange = fpsMax - fpsMin
  const stabilityScore = Math.max(0, 100 - (fpsRange / fpsAvg) * 100)

  return Math.round(stabilityScore * 100) / 100
}

/**
 * Generate unique benchmark session ID
 */
export function generateBenchmarkId(): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 8)
  return `bm_${timestamp}_${random}`
}

/**
 * Collect system information (privacy-safe)
 */
export function collectSystemInfo(gl: WebGLRenderingContext | null): SystemInfo {
  const system: SystemInfo = {
    gpu: 'Unknown',
    userAgent: navigator.userAgent,
    screen: {
      width: window.screen.width,
      height: window.screen.height,
      pixelRatio: window.devicePixelRatio || 1
    },
    webgl: {
      version: 'Unknown'
    },
    timestamp: new Date().toISOString()
  }

  if (gl) {
    // Get WebGL version
    system.webgl.version = gl.getParameter(gl.VERSION) || 'Unknown'

    // Try to get GPU info (may be blocked for privacy)
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
    if (debugInfo) {
      system.webgl.vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL)
      system.webgl.renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
      system.gpu = system.webgl.renderer || 'Unknown'
    }

    // Get other WebGL capabilities
    system.webgl.maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE)

    // Get supported extensions (filtered for privacy)
    const extensions = gl.getSupportedExtensions()
    if (extensions) {
      // Only include performance-related extensions, filter out fingerprinting ones
      const safeExtensions = extensions.filter(ext =>
        ext.includes('OES_') ||
        ext.includes('WEBGL_') ||
        ext.includes('EXT_texture') ||
        ext.includes('ANGLE_')
      )
      system.webgl.extensions = safeExtensions
    }
  }

  return system
}

/**
 * Download file to user's device
 */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  // Clean up the URL object
  setTimeout(() => URL.revokeObjectURL(url), 100)
}

/**
 * Export benchmark data to CSV file
 */
export function exportBenchmarkCSV(data: AdapterSnapshot): void {
  const csv = exportToCSV(data)
  const timestamp = new Date().toISOString().slice(0, 10)
  const filename = `volume-shader-benchmark-${timestamp}-${data.id}.csv`

  downloadFile(csv, filename, 'text/csv;charset=utf-8;')
}

/**
 * Export benchmark data to JSON file
 */
export function exportBenchmarkJSON(data: AdapterSnapshot): void {
  const json = exportToJSON(data)
  const timestamp = new Date().toISOString().slice(0, 10)
  const filename = `volume-shader-benchmark-${timestamp}-${data.id}.json`

  downloadFile(json, filename, 'application/json;charset=utf-8;')
}

/**
 * Create benchmark snapshot from current state
 */
export function createBenchmarkSnapshot(
  metrics: BenchmarkMetrics,
  config: RenderConfig,
  system: SystemInfo,
  notes?: string
): AdapterSnapshot {
  const id = generateBenchmarkId()

  // Calculate stability if not provided
  if (!metrics.stability) {
    metrics.stability = calculateStability(metrics.fpsMin, metrics.fpsMax, metrics.fps)
  }

  return {
    id,
    metrics,
    config,
    system,
    notes
  }
}