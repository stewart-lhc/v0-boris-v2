import prisma from '@/lib/db/prisma'
import {
  getPresetNameQueryVariants,
  getDeviceTypeFromSample,
  type DeviceType
} from '@/lib/utils/device-detection'
import { extractVendor, normalizeGpuName } from '@/lib/utils/gpu-utils'

export type AggregatedLeaderboardEntry = {
  rank: number
  gpuName: string
  vendor: string
  p50Fps: number
  p10Fps: number
  p90Fps: number
  sampleCount: number
  updatedAt: string
}

export type AggregatedLeaderboardResult = {
  entries: AggregatedLeaderboardEntry[]
  generatedAt: string
  latestSampleAt: string | null
}

const percentile = (values: number[], percentileValue: number) => {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const index = Math.min(
    sorted.length - 1,
    Math.max(0, Math.floor(sorted.length * percentileValue))
  )
  return sorted[index]
}

export const getAggregatedLeaderboard = async (
  preset: string,
  deviceType: DeviceType,
  limit = 50
): Promise<AggregatedLeaderboardResult> => {
  if (!process.env.DATABASE_URL) {
    return {
      entries: [],
      generatedAt: new Date().toISOString(),
      latestSampleAt: null
    }
  }

  const presetNameVariants = getPresetNameQueryVariants(preset)

  const samples = await prisma.sample.findMany({
    where: {
      presetName: { in: presetNameVariants }
    },
    select: {
      sessionId: true,
      adapterName: true,
      gpu: true,
      fps: true,
      createdAt: true,
      userAgent: true,
      screenWidth: true,
      screenHeight: true,
      pixelRatio: true
    }
  })

  const filteredSamples = samples.filter(sample => {
    const detectedType = getDeviceTypeFromSample(sample)
    if (detectedType !== deviceType) return false
    if (!Number.isFinite(sample.fps) || sample.fps <= 0 || sample.fps > 1000) return false
    return true
  })

  const groups = new Map<string, typeof filteredSamples>()

  const dedupedBySession = new Map<string, (typeof filteredSamples)[number]>()
  filteredSamples.forEach(sample => {
    const key = `${sample.sessionId}::${normalizeGpuName(sample.adapterName || sample.gpu)}`
    const existing = dedupedBySession.get(key)
    if (!existing || sample.createdAt.getTime() > existing.createdAt.getTime()) {
      dedupedBySession.set(key, sample)
    }
  })

  Array.from(dedupedBySession.values()).forEach(sample => {
    const gpuName = normalizeGpuName(sample.adapterName || sample.gpu)
    if (!groups.has(gpuName)) {
      groups.set(gpuName, [])
    }
    groups.get(gpuName)!.push(sample)
  })

  const entries: AggregatedLeaderboardEntry[] = Array.from(groups.entries()).map(
    ([gpuName, groupSamples]) => {
      const fpsValues = groupSamples.map(sample => sample.fps)
      const p10Fps = percentile(fpsValues, 0.1)
      const p50Fps = percentile(fpsValues, 0.5)
      const p90Fps = percentile(fpsValues, 0.9)
      const updatedAt = groupSamples
        .map(sample => sample.createdAt)
        .sort((a, b) => b.getTime() - a.getTime())[0]

      return {
        rank: 0,
        gpuName,
        vendor: extractVendor(gpuName),
        p50Fps: Number(p50Fps.toFixed(1)),
        p10Fps: Number(p10Fps.toFixed(1)),
        p90Fps: Number(p90Fps.toFixed(1)),
        sampleCount: groupSamples.length,
        updatedAt: updatedAt ? updatedAt.toISOString() : new Date().toISOString()
      }
    }
  )

  entries.sort((a, b) => b.p50Fps - a.p50Fps)
  const rankedEntries = entries.slice(0, limit).map((entry, index) => ({
    ...entry,
    rank: index + 1
  }))

  const latestSampleAt =
    filteredSamples.length > 0
      ? filteredSamples
          .map(sample => sample.createdAt)
          .sort((a, b) => b.getTime() - a.getTime())[0]
          ?.toISOString() ?? null
      : null

  return {
    entries: rankedEntries,
    generatedAt: new Date().toISOString(),
    latestSampleAt
  }
}
