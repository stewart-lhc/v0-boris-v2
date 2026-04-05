import { NextResponse } from 'next/server'
import { denormalizePresetName, type DeviceType } from '@/lib/utils/device-detection'
import { getAggregatedLeaderboard } from '@/lib/data/leaderboard-aggregate'

const buildMarkdown = (
  preset: string,
  deviceType: DeviceType,
  data: Awaited<ReturnType<typeof getAggregatedLeaderboard>> | null
) => {
  const presetLabel = denormalizePresetName(preset)
  const deviceLabel = deviceType === 'phone' ? 'Mobile' : 'Desktop'
  const generatedAt = new Date().toISOString()

  if (!data || data.entries.length === 0) {
    return `# Volume Shader Leaderboard (${presetLabel} • ${deviceLabel})\n\nNo data available.\n`
  }

  const lines = [
    `# Volume Shader Leaderboard (${presetLabel} • ${deviceLabel})`,
    '',
    `Generated at: ${data.generatedAt ?? generatedAt}`,
    `Latest sample update: ${data.latestSampleAt ?? '—'}`,
    '',
    `Total GPUs: ${data.entries.length}`,
    '',
    '## Top Results',
    '',
    '| Rank | GPU | Vendor | Median FPS (p50) | p10 / p90 | Samples (N) | Last Updated |',
    '| --- | --- | --- | --- | --- | --- | --- |'
  ]

  data.entries.forEach(entry => {
    lines.push(
      `| ${entry.rank} | ${entry.gpuName} | ${entry.vendor} | ${entry.p50Fps.toFixed(1)} | ${entry.p10Fps.toFixed(1)} / ${entry.p90Fps.toFixed(1)} | ${entry.sampleCount} | ${entry.updatedAt} |`
    )
  })

  lines.push('')
  lines.push(`View leaderboard: https://www.volumeshader.dev/en/leaderboard/${preset}/${deviceType}`)

  return lines.join('\n')
}

export async function GET(
  request: Request,
  { params }: { params: { preset: string; deviceType: DeviceType } }
) {
  const preset = params.preset
  const deviceType = params.deviceType

  let data: Awaited<ReturnType<typeof getAggregatedLeaderboard>> | null = null

  try {
    data = await getAggregatedLeaderboard(preset, deviceType, 50)
  } catch (error) {
    console.error('Failed to build leaderboard markdown:', error)
  }

  const content = buildMarkdown(preset, deviceType, data)

  return new NextResponse(content, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'X-Robots-Tag': 'noindex, follow',
      'Cache-Control': 'public, max-age=300'
    }
  })
}
