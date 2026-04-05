/**
 * Enhanced GPU Utilities with ANGLE Fallback Support
 *
 * Extends the original gpu-utils with intelligent fallback mechanisms
 * for cases where adapterName is just "ANGLE" but other fields contain real GPU info.
 */

import { normalizeGpuName as originalNormalizeGpuName } from './gpu-utils'

/**
 * Enhanced GPU name normalization with intelligent fallbacks
 *
 * This function handles cases where adapterName is unhelpful (e.g., just "ANGLE")
 * but other GPU fields contain the actual GPU information.
 */
export function normalizeGpuNameWithFallback(
  adapterName: string | null | undefined,
  fallbackFields: {
    gpu?: string | null
    glUnmaskedRenderer?: string | null
    glRenderer?: string | null
    wgpuAdapterDescription?: string | null
    webglRenderer?: string | null
  } = {}
): string {
  // If adapterName is available and meaningful, use it
  if (adapterName && adapterName.trim() !== 'ANGLE') {
    return originalNormalizeGpuName(adapterName)
  }

  // Fallback priority order: most specific to least specific
  const fallbackCandidates = [
    // WebGPU adapter description (most reliable for WebGPU)
    fallbackFields.wgpuAdapterDescription,

    // WebGL unmasked renderer (most reliable for WebGL)
    fallbackFields.glUnmaskedRenderer,

    // Legacy GPU field (often has full ANGLE string)
    fallbackFields.gpu,

    // WebGL renderer (less specific but still useful)
    fallbackFields.glRenderer,

    // Legacy WebGL renderer
    fallbackFields.webglRenderer,
  ]

  // Try each fallback field until we find a useful GPU name
  for (const candidate of fallbackCandidates) {
    if (candidate && candidate.trim() !== 'ANGLE' && candidate.trim() !== '') {
      const normalized = originalNormalizeGpuName(candidate)

      // If we got something meaningful (not just "ANGLE" or "Unknown")
      if (normalized && !normalized.includes('ANGLE (Unknown)') && normalized !== 'Unknown GPU') {
        return normalized
      }
    }
  }

  // Last resort: if we really have nothing, return a more descriptive name
  return 'ANGLE (Unknown GPU)'
}

/**
 * Extract the best available GPU name from multiple fields
 *
 * This is useful for display purposes where we want the most specific
 * GPU name available, not just for normalization/grouping.
 */
export function extractBestGpuName(
  adapterName: string | null | undefined,
  fallbackFields: {
    gpu?: string | null
    glUnmaskedRenderer?: string | null
    glRenderer?: string | null
    wgpuAdapterDescription?: string | null
    webglRenderer?: string | null
  } = {}
): string {
  // Use the enhanced normalization which already tries all fields
  return normalizeGpuNameWithFallback(adapterName, fallbackFields)
}

/**
 * Create a stable GPU ID using enhanced normalization
 */
export function createEnhancedGpuId(
  adapterName: string | null | undefined,
  fallbackFields: {
    gpu?: string | null
    glUnmaskedRenderer?: string | null
    glRenderer?: string | null
    wgpuAdapterDescription?: string | null
    webglRenderer?: string | null
  } = {}
): string {
  const normalized = normalizeGpuNameWithFallback(adapterName, fallbackFields)

  // Fallback for empty/invalid normalized names
  if (!normalized || normalized.trim().length === 0) {
    console.warn(`⚠️  Empty normalized name for adapter: "${adapterName}"`)

    // Create ID from raw adapter name as emergency fallback
    return 'unknown-' + (adapterName || 'unknown')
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
 * Check if a GPU entry is an "ANGLE (Unknown)" case that could be fixed
 */
export function isAngleUnknownCase(gpuName: string): boolean {
  return gpuName.includes('ANGLE (Unknown)') || gpuName === 'ANGLE'
}

/**
 * Extract GPU info from a complex ANGLE string
 *
 * Enhanced version that can handle various ANGLE formats
 */
export function parseAngleString(angleString: string): {
  vendor: string
  model: string
  backend?: string
} | null {
  if (!angleString || !angleString.includes('ANGLE')) {
    return null
  }

  // Standard ANGLE format: "ANGLE (Vendor, Model, Backend)"
  const standardMatch = angleString.match(/^ANGLE\s*\(([^,]+),\s*([^,]+)(?:,\s*(.+?))?$/i)
  if (standardMatch) {
    return {
      vendor: standardMatch[1].trim(),
      model: standardMatch[2].trim(),
      backend: standardMatch[3]?.trim()
    }
  }

  // Metal ANGLE format: "Vendor, ANGLE Metal Renderer: Model, Version"
  const metalMatch = angleString.match(/^([^,]+),\s*ANGLE Metal Renderer:\s*([^,]+)/i)
  if (metalMatch) {
    return {
      vendor: metalMatch[1].trim(),
      model: metalMatch[2].trim(),
      backend: 'Metal'
    }
  }

  return null
}

/**
 * Test the enhanced GPU normalization with sample data
 */
export function testEnhancedNormalization(): void {
  console.log('🧪 Testing Enhanced GPU Normalization...\n')

  const testCases = [
    {
      name: 'Direct ANGLE with full info',
      adapterName: 'ANGLE',
      gpu: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4050 Laptop GPU (0x000028A1) Direct3D11 vs_5_0 ps_5_0, D3D11)',
      expected: 'NVIDIA GeForce RTX 4050 Laptop GPU'
    },
    {
      name: 'WebGPU with adapter description',
      adapterName: 'ANGLE',
      wgpuAdapterDescription: 'NVIDIA GeForce RTX 4090',
      expected: 'NVIDIA GeForce RTX 4090'
    },
    {
      name: 'WebGL with unmasked renderer',
      adapterName: 'ANGLE',
      glUnmaskedRenderer: 'ANGLE (AMD, AMD Radeon HD 7700 Series (0x0000683D) Direct3D11 vs_5_0 ps_5_0, D3D11)',
      expected: 'AMD Radeon HD 7700 Series'
    },
    {
      name: 'Complex AMD GPU',
      adapterName: 'ANGLE',
      gpu: 'ANGLE (AMD, AMD RadeonT 660M (0x00001681) Direct3D11 vs_5_0 ps_5_0, D3D11)',
      expected: 'AMD RadeonT 660M'
    },
    {
      name: 'No fallback available',
      adapterName: 'ANGLE',
      expected: 'ANGLE (Unknown GPU)'
    }
  ]

  testCases.forEach((testCase, index) => {
    const result = normalizeGpuNameWithFallback(
      testCase.adapterName,
      {
        gpu: testCase.gpu,
        wgpuAdapterDescription: testCase.wgpuAdapterDescription,
        glUnmaskedRenderer: testCase.glUnmaskedRenderer
      }
    )

    const passed = result === testCase.expected
    console.log(`${passed ? '✅' : '❌'} Test ${index + 1}: ${testCase.name}`)
    console.log(`   Input: ${testCase.adapterName}`)
    if (testCase.gpu) console.log(`   GPU: ${testCase.gpu}`)
    if (testCase.wgpuAdapterDescription) console.log(`   WebGPU: ${testCase.wgpuAdapterDescription}`)
    if (testCase.glUnmaskedRenderer) console.log(`   WebGL: ${testCase.glUnmaskedRenderer}`)
    console.log(`   Expected: ${testCase.expected}`)
    console.log(`   Got: ${result}`)
    console.log('')
  })
}