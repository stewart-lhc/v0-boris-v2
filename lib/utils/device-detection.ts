/**
 * Device Type Detection Utility
 *
 * Determines whether a device is phone or PC based on:
 * - User Agent string
 * - Screen dimensions
 * - GPU characteristics
 */

/**
 * Device type classification
 */
export type DeviceType = 'phone' | 'pc'

/**
 * Device detection result with confidence score
 */
export interface DeviceDetectionResult {
  type: DeviceType
  confidence: number
  reasons: string[]
}

/**
 * Detect device type from User Agent string
 */
export function detectDeviceFromUserAgent(userAgent: string): DeviceType {
  if (!userAgent) return 'pc'

  // Mobile device indicators
  const mobilePatterns = [
    /Android/i,
    /webOS/i,
    /iPhone/i,
    /iPad/i,
    /iPod/i,
    /BlackBerry/i,
    /Windows Phone/i,
    /Mobile/i,
    /Opera Mini/i
  ]

  return mobilePatterns.some(pattern => pattern.test(userAgent)) ? 'phone' : 'pc'
}

/**
 * Detect device type from screen dimensions
 */
export function detectDeviceFromScreen(
  width: number,
  height: number,
  pixelRatio: number
): DeviceType {
  // Mobile devices typically have smaller screens
  // Even with high pixel ratio, physical dimensions remain small
  const maxDimension = Math.max(width, height)
  const minDimension = Math.min(width, height)

  // Tablets and phones typically have max dimension < 1024px (physical)
  // or aspect ratio closer to portrait
  const aspectRatio = maxDimension / minDimension

  // Phone indicators:
  // - Max dimension < 1000px
  // - Aspect ratio > 1.5 (portrait-ish)
  // - High pixel ratio (> 2) with small screen
  if (maxDimension < 1000 || (aspectRatio > 1.5 && maxDimension < 1400)) {
    return 'phone'
  }

  return 'pc'
}

/**
 * Detect device type from GPU name
 */
export function detectDeviceFromGpu(gpuName: string): DeviceType | null {
  if (!gpuName) return null

  const lowerGpu = gpuName.toLowerCase()

  // Mobile GPU indicators
  const mobileGpuPatterns = [
    'adreno',
    'mali',
    'powervr',
    'apple a',
    'snapdragon',
    'tegra',
    'imgtech'
  ]

  if (mobileGpuPatterns.some(pattern => lowerGpu.includes(pattern))) {
    return 'phone'
  }

  // Desktop/Laptop GPU indicators
  const desktopGpuPatterns = [
    'geforce',
    'radeon',
    'intel uhd',
    'intel iris',
    'intel arc',
    'quadro',
    'rtx',
    'gtx',
    'rx ',
    'vega',
    'apple m' // Apple Silicon (Mac)
  ]

  if (desktopGpuPatterns.some(pattern => lowerGpu.includes(pattern))) {
    return 'pc'
  }

  return null
}

/**
 * Comprehensive device type detection with confidence scoring
 */
export function detectDeviceType(params: {
  userAgent?: string
  screenWidth?: number
  screenHeight?: number
  pixelRatio?: number
  gpuName?: string
}): DeviceDetectionResult {
  const reasons: string[] = []
  let phoneScore = 0
  let pcScore = 0

  // 1. User Agent detection (high confidence)
  if (params.userAgent) {
    const uaType = detectDeviceFromUserAgent(params.userAgent)
    if (uaType === 'phone') {
      phoneScore += 3
      reasons.push('Mobile User Agent detected')
    } else {
      pcScore += 3
      reasons.push('Desktop User Agent detected')
    }
  }

  // 2. Screen dimensions detection (medium confidence)
  if (params.screenWidth && params.screenHeight && params.pixelRatio) {
    const screenType = detectDeviceFromScreen(
      params.screenWidth,
      params.screenHeight,
      params.pixelRatio
    )
    if (screenType === 'phone') {
      phoneScore += 2
      reasons.push(`Small screen: ${params.screenWidth}x${params.screenHeight}`)
    } else {
      pcScore += 2
      reasons.push(`Large screen: ${params.screenWidth}x${params.screenHeight}`)
    }
  }

  // 3. GPU detection (high confidence)
  if (params.gpuName) {
    const gpuType = detectDeviceFromGpu(params.gpuName)
    if (gpuType === 'phone') {
      phoneScore += 3
      reasons.push(`Mobile GPU: ${params.gpuName}`)
    } else if (gpuType === 'pc') {
      pcScore += 3
      reasons.push(`Desktop GPU: ${params.gpuName}`)
    }
  }

  // Determine final type and confidence
  const totalScore = phoneScore + pcScore
  const type: DeviceType = phoneScore > pcScore ? 'phone' : 'pc'
  const winningScore = Math.max(phoneScore, pcScore)
  const confidence = totalScore > 0 ? winningScore / totalScore : 0.5

  return {
    type,
    confidence,
    reasons
  }
}

/**
 * Simple device type detection for samples
 * Returns 'phone' or 'pc' based on available data
 */
export function getDeviceTypeFromSample(sample: {
  userAgent?: string | null
  screenWidth?: number | null
  screenHeight?: number | null
  pixelRatio?: number | null
  adapterName?: string | null
  gpu?: string | null
}): DeviceType {
  const result = detectDeviceType({
    userAgent: sample.userAgent || undefined,
    screenWidth: sample.screenWidth || undefined,
    screenHeight: sample.screenHeight || undefined,
    pixelRatio: sample.pixelRatio || undefined,
    gpuName: sample.adapterName || sample.gpu || undefined
  })

  return result.type
}

/**
 * Normalize preset name to URL-safe format
 */
export function normalizePresetName(preset: string): string {
  // Convert "Ultra Low" to "ultralow", "Very High" to "veryhigh"
  return preset.toLowerCase().replace(/\s+/g, '')
}

/**
 * Denormalize URL preset to display name
 */
export function denormalizePresetName(urlPreset: string): string {
  const presetMap: Record<string, string> = {
    'ultralow': 'Ultra Low',
    'low': 'Low',
    'balanced': 'Balanced',
    'high': 'High',
    'veryhigh': 'Very High',
    'extreme': 'Extreme',
    'insane': 'Insane'
  }

  return presetMap[urlPreset.toLowerCase()] || urlPreset
}

/**
 * Build tolerant preset name variants for database queries.
 * Handles legacy rows that may store presets as:
 * - Display name: "Ultra Low"
 * - Compact slug: "ultralow"
 * - Hyphenated slug: "ultra-low"
 */
export function getPresetNameQueryVariants(preset: string): string[] {
  const raw = (preset || '').trim()
  if (!raw) return []

  const displayName = denormalizePresetName(raw)
  const compact = normalizePresetName(displayName)
  const hyphenated = displayName.toLowerCase().replace(/\s+/g, '-')

  return Array.from(new Set([raw, displayName, compact, hyphenated]))
}

/**
 * Get all valid preset names (URL format)
 */
export function getValidPresets(): string[] {
  return ['ultralow', 'low', 'balanced', 'high', 'veryhigh', 'extreme', 'insane']
}

/**
 * Get all valid device types
 */
export function getValidDeviceTypes(): DeviceType[] {
  return ['phone', 'pc']
}

/**
 * Validate preset and device type combination
 */
export function isValidLeaderboardRoute(preset: string, deviceType: string): boolean {
  return (
    getValidPresets().includes(preset.toLowerCase()) &&
    getValidDeviceTypes().includes(deviceType.toLowerCase() as DeviceType)
  )
}
