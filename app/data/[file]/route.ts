import { NextRequest, NextResponse } from 'next/server'
import { type DeviceType } from '@/lib/utils/device-detection'
import { deviceEntries } from '@/lib/data/devices-data'
import { getAggregatedLeaderboard } from '@/lib/data/leaderboard-aggregate'

type FileParseResult =
  | { type: 'devices'; format: 'csv' | 'json' }
  | { type: 'leaderboard'; preset: string; deviceType: DeviceType; format: 'csv' | 'json' }

const parseFileParam = (fileParam: string): FileParseResult | null => {
  if (fileParam === 'devices.csv') {
    return { type: 'devices', format: 'csv' }
  }
  if (fileParam === 'devices.json') {
    return { type: 'devices', format: 'json' }
  }

  const match = /^leaderboard_([a-z0-9]+)_(pc|phone)\.(csv|json)$/i.exec(fileParam)
  if (!match) return null

  return {
    type: 'leaderboard',
    preset: match[1].toLowerCase(),
    deviceType: match[2].toLowerCase() as DeviceType,
    format: match[3].toLowerCase() as 'csv' | 'json'
  }
}

const toCsv = (headers: string[], rows: Array<Array<string | number>>) => {
  const escape = (value: string | number) => {
    const stringValue = String(value ?? '')
    if (/[",\n]/.test(stringValue)) {
      return `"${stringValue.replace(/"/g, '""')}"`
    }
    return stringValue
  }

  return [
    headers.join(','),
    ...rows.map(row => row.map(escape).join(','))
  ].join('\n')
}

const buildLeaderboardData = async (preset: string, deviceType: DeviceType) => {
  const aggregated = await getAggregatedLeaderboard(preset, deviceType, 500)
  return aggregated
}

export async function GET(
  request: NextRequest,
  { params }: { params: { file: string } }
) {
  const file = parseFileParam(params.file)
  if (!file) {
    return NextResponse.json(
      { message: 'Unsupported data file.' },
      { status: 404 }
    )
  }

  if (file.type === 'devices') {
    if (file.format === 'json') {
      return NextResponse.json(
        {
          generatedAt: new Date().toISOString(),
          entries: deviceEntries
        },
        {
          headers: {
            'Cache-Control': 'public, max-age=3600',
            'X-Robots-Tag': 'noindex, follow'
          }
        }
      )
    }

    const csv = toCsv(
      ['name', 'preset', 'fps', 'tier', 'price', 'isNew', 'category'],
      deviceEntries.map(entry => [
        entry.name,
        entry.preset,
        entry.fps,
        entry.tier,
        entry.price ?? '',
        entry.isNew ? 'true' : 'false',
        entry.category
      ])
    )

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'X-Robots-Tag': 'noindex, follow'
      }
    })
  }

  const leaderboard = await buildLeaderboardData(file.preset, file.deviceType)

  if (file.format === 'json') {
      return NextResponse.json(
        {
          preset: file.preset,
          deviceType: file.deviceType,
          total: leaderboard.entries.length,
          generatedAt: leaderboard.generatedAt,
          latestSampleAt: leaderboard.latestSampleAt,
          entries: leaderboard.entries
        },
      {
        headers: {
          'Cache-Control': 'public, max-age=300',
          'X-Robots-Tag': 'noindex, follow'
        }
      }
    )
  }

  const csv = toCsv(
    ['rank', 'gpuName', 'vendor', 'p50Fps', 'p10Fps', 'p90Fps', 'sampleCount', 'updatedAt'],
    leaderboard.entries.map(entry => [
      entry.rank,
      entry.gpuName,
      entry.vendor,
      entry.p50Fps,
      entry.p10Fps,
      entry.p90Fps,
      entry.sampleCount,
      entry.updatedAt
    ])
  )

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      'X-Robots-Tag': 'noindex, follow'
    }
  })
}
