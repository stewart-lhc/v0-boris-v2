/**
 * GPU Utilities for Leaderboard
 *
 * Functions for normalizing GPU names, extracting vendors, and categorizing GPUs
 */

export type GpuVendor = 'NVIDIA' | 'AMD' | 'Intel' | 'Apple' | 'ARM/Mobile' | 'Other'

/**
 * Extract GPU vendor from adapter name
 */
export function extractVendor(adapterName: string): GpuVendor {
  const normalized = adapterName.toLowerCase()

  // NVIDIA patterns
  if (/nvidia|geforce|rtx|gtx|quadro|tesla|titan/i.test(adapterName)) {
    return 'NVIDIA'
  }

  // AMD patterns
  if (/amd|radeon|rx \d{3,4}|vega|navi|rdna/i.test(adapterName)) {
    return 'AMD'
  }

  // Intel patterns
  if (/intel|uhd|iris|arc|xe/i.test(adapterName)) {
    return 'Intel'
  }

  // Apple patterns
  if (/apple|m1|m2|m3|m4/i.test(adapterName)) {
    return 'Apple'
  }

  // ARM/Mobile patterns
  if (/mali|adreno|powervr|arm/i.test(adapterName)) {
    return 'ARM/Mobile'
  }

  return 'Other'
}

/**
 * Normalize GPU name for consistent grouping
 * Removes driver info, suffixes, and standardizes format
 * Special handling for ANGLE adapter names
 */
export function normalizeGpuName(name: string): string {
  if (!name) return 'Unknown GPU'

  // ANGLE format: "ANGLE (Vendor, GPU Model, Backend)"
  // Example: "ANGLE (Qualcomm, Adreno (TM) 735, OpenGL ES 3.2)"
  // Extract the meaningful GPU info from the ANGLE wrapper
  const angleMatch = name.match(/^ANGLE\s*\(([^,]+),\s*(.+?)(?:,|$)/i)
  if (angleMatch) {
    const vendor = angleMatch[1].trim()
    let gpuModel = angleMatch[2].trim()

    // Build meaningful name from extracted parts
    if (vendor && gpuModel) {
      // Clean up the GPU model string
      let cleanGpu = gpuModel
        .replace(/\s*,.*$/i, '')          // Remove everything after comma
        .replace(/\s*Direct3D.*$/i, '')   // Remove D3D version info
        .replace(/\s*OpenGL.*$/i, '')     // Remove OpenGL version info
        .replace(/\s*Vulkan.*$/i, '')     // Remove Vulkan version info
        .replace(/\s*\(TM\)\s*/gi, ' ')   // Remove trademark symbols with spaces
        .replace(/\s*\(R\)\s*/gi, ' ')    // Remove registered symbols with spaces
        .replace(/\s+/g, ' ')             // Normalize whitespace
        .trim()

      // Remove vendor duplication in the model itself (e.g., "AMD, AMD Radeon" -> "AMD Radeon")
      cleanGpu = cleanGpu.replace(new RegExp(`^${vendor}\\s*,\\s*${vendor}\\s+`, 'i'), `${vendor} `)

      // Combine vendor and model (remove vendor duplication)
      const vendorLower = vendor.toLowerCase()
      const modelLower = cleanGpu.toLowerCase()

      if (modelLower.startsWith(vendorLower)) {
        // Avoid duplication: "NVIDIA NVIDIA GeForce" -> "NVIDIA GeForce"
        return cleanGpu
      } else if (modelLower.includes(', ') && modelLower.split(',')[0].trim().toLowerCase() === vendorLower) {
        // Handle comma-separated duplication: "NVIDIA, NVIDIA GeForce" -> "NVIDIA GeForce"
        return modelLower.split(',').slice(1).join(',').trim()
      } else {
        return `${vendor} ${cleanGpu}`
      }
    }
  }

  // ANGLE Metal format: "Vendor, ANGLE Metal Renderer: GPU Model, Version)"
  // Example: "Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)"
  const angleMetalMatch = name.match(/^([^,]+),\s*ANGLE Metal Renderer:\s*([^,]+)/i)
  if (angleMetalMatch) {
    const vendor = angleMetalMatch[1].trim()
    const gpuModel = angleMetalMatch[2].trim()

    // Remove vendor duplication
    const vendorLower = vendor.toLowerCase()
    const modelLower = gpuModel.toLowerCase()

    if (modelLower.startsWith(vendorLower)) {
      return gpuModel
    } else {
      return `${vendor} ${gpuModel}`
    }
  }

  // Just "ANGLE" with no details - keep it
  if (name.trim().toUpperCase() === 'ANGLE') {
    return 'ANGLE (Unknown)'
  }

  // ANGLE with complex GPU info: "ANGLE (NVIDIA, NVIDIA GeForce RTX 5070 Ti Laptop GPU (0x00002F18) Direct3D11 vs_5_0 ps_5_0, D3D11)"
  const complexAngleMatch = name.match(/^ANGLE\s*\(([^,]+),\s*([^,]+)(?:\s*\([^)]*\))?\s*(?:,|$)/i)
  if (complexAngleMatch) {
    const vendor = complexAngleMatch[1].trim()
    let gpuModel = complexAngleMatch[2].trim()

    // Apply the successful cleaning logic from test script
    gpuModel = gpuModel
      // Remove hex device IDs first
      .replace(/\s*\(0x[0-9a-fA-F]+\)/g, '')
      // Remove backend info at end
      .split(',')[0]  // Take only first part before comma
      .replace(/\s*Direct3D.*$/i, '')
      .replace(/\s*OpenGL.*$/i, '')
      .replace(/\s*Vulkan.*$/i, '')
      .replace(/\s*vs_\d+_\d+\s*ps_\d+.*$/i, '')
      .replace(/\s*\([^)]*\).*$/i, '') // Remove anything in parentheses
      // Remove specific patterns
      .replace(/\s*Laptop GPU/gi, '')
      .replace(/\s*\([^)]*\) GPU/gi, '') // Anything ending with GPU
      // Remove trademark symbols
      .replace(/\(TM\)/gi, '')
      .replace(/\(R\)/gi, '')
      // Remove vendor duplication and normalize
      .replace(/^(\w+)\s*,\s*\1\s+/i, '$1 ')  // Handle comma-separated duplication
      .replace(/^(\w+)\s+\1\s+/i, '$1 ')      // Handle space-separated duplication
      .replace(/\s+/g, ' ')
      .trim()

    // Remove vendor duplication
    const vendorLower = vendor.toLowerCase()
    const modelLower = gpuModel.toLowerCase()

    if (modelLower.startsWith(vendorLower)) {
      return gpuModel
    } else {
      return `${vendor} ${gpuModel}`
    }
  }

  // Non-ANGLE adapters: apply standard normalization
  let normalized = name
    // Remove backend/driver info
    .replace(/\s+Direct3D.*$/i, '')
    .replace(/\s+OpenGL.*$/i, '')
    .replace(/\s+Vulkan.*$/i, '')
    .replace(/\s+Metal.*$/i, '')

    // Remove trailing ANGLE suffix
    .replace(/\s+ANGLE\s*\([^)]*\)\s*$/i, '')

    // Remove hex device IDs and various device info
    .replace(/\s*\(0x[0-9a-fA-F]+\)/g, '')  // Remove hex device IDs
    .replace(/\s*Laptop GPU/gi, '')       // Remove "Laptop GPU"
    .replace(/\s*Direct3D.*$/i, '')        // Remove D3D version info
    .replace(/\s*OpenGL.*$/i, '')          // Remove OpenGL version info
    .replace(/\s*Vulkan.*$/i, '')          // Remove Vulkan version info

    // Remove trademark symbols
    .replace(/\(TM\)/gi, '')
    .replace(/\(R\)/gi, '')

    // Remove parenthetical info at end (but preserve main content)
    .replace(/\s*\([^)]*\)\s*$/i, '')

    // Remove trailing version numbers
    .replace(/\s+v?\d+\.\d+.*$/i, '')

    // Remove vendor duplication (e.g., "NVIDIA NVIDIA GeForce" and "NVIDIA, NVIDIA GeForce")
    .replace(/^(\w+)\s*,\s*\1\s+/i, '$1 ')  // Handle "AMD, AMD Radeon"
    .replace(/^(\w+)\s+\1\s+/i, '$1 ')     // Handle "AMD AMD Radeon"

    // Normalize whitespace
    .replace(/\s+/g, ' ')
    .trim()

  return normalized
}

/**
 * Create a stable GPU ID for grouping
 * Used as unique identifier in leaderboard
 */
export function createGpuId(adapterName: string): string {
  const normalized = normalizeGpuName(adapterName)

  // Fallback for empty/invalid normalized names
  if (!normalized || normalized.trim().length === 0) {
    console.warn(`⚠️  Empty normalized name for adapter: "${adapterName}"`)

    // Create ID from raw adapter name as emergency fallback
    return 'unknown-' + adapterName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50)
  }

  return normalized
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Extract GPU model/series for categorization
 * Examples: RTX 4090 -> "RTX 40 Series", RX 7900 -> "RX 7000 Series"
 */
export function extractGpuSeries(adapterName: string): string {
  const normalized = adapterName.toUpperCase()

  // NVIDIA RTX Series
  const rtxMatch = normalized.match(/RTX\s*(\d)(\d)\d{2}/)
  if (rtxMatch) {
    return `RTX ${rtxMatch[1]}${rtxMatch[2]}00 Series`
  }

  // NVIDIA GTX Series
  const gtxMatch = normalized.match(/GTX\s*(\d)(\d)\d{2}/)
  if (gtxMatch) {
    return `GTX ${gtxMatch[1]}${gtxMatch[2]}00 Series`
  }

  // AMD RX Series
  const rxMatch = normalized.match(/RX\s*(\d)(\d)\d{2}/)
  if (rxMatch) {
    return `RX ${rxMatch[1]}000 Series`
  }

  // Intel Arc Series
  const arcMatch = normalized.match(/ARC\s*([A-Z])(\d)\d{2}/)
  if (arcMatch) {
    return `Arc ${arcMatch[1]}-Series`
  }

  // Apple M-Series
  const appleMatch = normalized.match(/M(\d+)\s*(MAX|PRO|ULTRA)?/)
  if (appleMatch) {
    return appleMatch[2] ? `M${appleMatch[1]} ${appleMatch[2]}` : `M${appleMatch[1]}`
  }

  return 'Other'
}

/**
 * Detect if GPU is discrete (dedicated) or integrated
 */
export function isIntegratedGpu(adapterName: string): boolean {
  const integrated = [
    /intel.*uhd/i,
    /intel.*iris/i,
    /amd.*radeon.*graphics/i, // APU integrated
    /vega.*graphics/i,
    /mali/i,
    /adreno/i,
    /powervr/i
  ]

  return integrated.some(pattern => pattern.test(adapterName))
}

/**
 * Detect if GPU is mobile/laptop variant
 */
export function isMobileGpu(adapterName: string): boolean {
  const mobile = [
    /mobile/i,
    /laptop/i,
    /max-q/i,
    /ti.*mobile/i
  ]

  return mobile.some(pattern => pattern.test(adapterName))
}

/**
 * Get GPU tier category (Entry/Mid/High/Enthusiast)
 */
export function getGpuTier(adapterName: string): 'Entry' | 'Mid-Range' | 'High-End' | 'Enthusiast' | 'Unknown' {
  const normalized = adapterName.toUpperCase()
  const vendor = extractVendor(adapterName)

  // NVIDIA
  if (vendor === 'NVIDIA') {
    if (/RTX\s*40[789]0|RTX\s*3090|TITAN/i.test(normalized)) return 'Enthusiast'
    if (/RTX\s*40[56]0|RTX\s*30[67]0/i.test(normalized)) return 'High-End'
    if (/RTX\s*40[34]0|RTX\s*30[45]0|GTX\s*16[56]0/i.test(normalized)) return 'Mid-Range'
    if (/RTX\s*30[23]0|GTX\s*16[0234]0/i.test(normalized)) return 'Entry'
  }

  // AMD
  if (vendor === 'AMD') {
    if (/RX\s*79[05]0|RX\s*69[05]0/i.test(normalized)) return 'Enthusiast'
    if (/RX\s*78[05]0|RX\s*68[05]0/i.test(normalized)) return 'High-End'
    if (/RX\s*77[05]0|RX\s*67[05]0/i.test(normalized)) return 'Mid-Range'
    if (/RX\s*76[05]0|RX\s*66[05]0/i.test(normalized)) return 'Entry'
  }

  // Intel Arc
  if (vendor === 'Intel') {
    if (/ARC\s*A7/i.test(normalized)) return 'High-End'
    if (/ARC\s*A5/i.test(normalized)) return 'Mid-Range'
    if (/ARC\s*A3/i.test(normalized)) return 'Entry'
  }

  // Apple (all considered high-end)
  if (vendor === 'Apple') {
    if (/ULTRA/i.test(normalized)) return 'Enthusiast'
    if (/MAX/i.test(normalized)) return 'High-End'
    if (/PRO/i.test(normalized)) return 'High-End'
    return 'Mid-Range'
  }

  return 'Unknown'
}

/**
 * Format FPS for display with appropriate precision
 */
export function formatFps(fps: number): string {
  if (fps >= 100) return Math.round(fps).toString()
  if (fps >= 10) return fps.toFixed(1)
  return fps.toFixed(2)
}

/**
 * Format stability percentage
 */
export function formatStability(stability: number): string {
  return `${stability.toFixed(1)}%`
}

/**
 * Get performance rating based on FPS
 */
export function getPerformanceRating(fps: number): {
  label: string
  color: string
  emoji: string
} {
  if (fps >= 200) return { label: 'Exceptional', color: 'text-purple-500', emoji: '🚀' }
  if (fps >= 144) return { label: 'Excellent', color: 'text-green-500', emoji: '⚡' }
  if (fps >= 90) return { label: 'Very Good', color: 'text-blue-500', emoji: '💪' }
  if (fps >= 60) return { label: 'Good', color: 'text-cyan-500', emoji: '✓' }
  if (fps >= 30) return { label: 'Playable', color: 'text-yellow-500', emoji: '👌' }
  return { label: 'Poor', color: 'text-red-500', emoji: '⚠️' }
}

/**
 * Get vendor badge color
 */
export function getVendorColor(vendor: GpuVendor): string {
  const colors: Record<GpuVendor, string> = {
    'NVIDIA': 'bg-green-500/10 text-green-500 border-green-500/20',
    'AMD': 'bg-red-500/10 text-red-500 border-red-500/20',
    'Intel': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    'Apple': 'bg-gray-500/10 text-gray-400 border-gray-500/20',
    'ARM/Mobile': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    'Other': 'bg-gray-500/10 text-gray-500 border-gray-500/20'
  }
  return colors[vendor]
}

/**
 * Parse browser name and version from user agent string
 */
export function parseBrowser(userAgent: string): { name: string; version: string } {
  const browsers = [
    { name: 'Chrome', pattern: /Chrome\/(\d+)/ },
    { name: 'Firefox', pattern: /Firefox\/(\d+)/ },
    { name: 'Safari', pattern: /Version\/(\d+).*Safari/ },
    { name: 'Edge', pattern: /Edg\/(\d+)/ },
    { name: 'Opera', pattern: /OPR\/(\d+)/ }
  ]

  for (const browser of browsers) {
    const match = userAgent.match(browser.pattern)
    if (match) {
      return { name: browser.name, version: match[1] }
    }
  }

  return { name: 'Unknown', version: '' }
}

/**
 * Parse OS from user agent string
 */
export function parseOs(userAgent: string): string {
  if (/Windows NT 10/.test(userAgent)) return 'Windows 11'
  if (/Windows/.test(userAgent)) return 'Windows'
  if (/Mac OS X 1[0-5]/.test(userAgent)) {
    const match = userAgent.match(/Mac OS X (\d+)_(\d+)/)
    if (match) return `macOS ${match[1]}.${match[2]}`
    return 'macOS'
  }
  if (/Mac/.test(userAgent)) return 'macOS'
  if (/Linux/.test(userAgent)) return 'Linux'
  if (/Android/.test(userAgent)) return 'Android'
  if (/iOS/.test(userAgent)) return 'iOS'
  return 'Unknown'
}
