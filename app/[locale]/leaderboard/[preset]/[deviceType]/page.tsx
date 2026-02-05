import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { SampleLeaderboardClient } from '@/components/leaderboard/SampleLeaderboardClient'
import { getAggregatedLeaderboard } from '@/lib/data/leaderboard-aggregate'
import {
  isValidLeaderboardRoute,
  type DeviceType
} from '@/lib/utils/device-detection'
import type { SampleLeaderboardResponse } from '@/lib/types/leaderboard'

const getBaseUrl = () => {
  const headersList = headers()
  const host = headersList.get('x-forwarded-host') ?? headersList.get('host')
  const protocol = headersList.get('x-forwarded-proto') ?? 'https'

  if (!host) {
    return 'http://localhost:3000'
  }

  return `${protocol}://${host}`
}

async function fetchInitialLeaderboardData(preset: string, deviceType: DeviceType) {
  const params = new URLSearchParams({
    preset,
    deviceType,
    page: '1',
    limit: '50'
  })

  try {
    const response = await fetch(
      `${getBaseUrl()}/api/leaderboard/samples?${params.toString()}`,
      { next: { revalidate: 300 } }
    )

    const result = (await response.json()) as SampleLeaderboardResponse
    return result.success ? result.data : null
  } catch (error) {
    console.error('Failed to fetch leaderboard data for SSR:', error)
    return null
  }
}

export default async function SampleLeaderboardPage({
  params
}: {
  params: { locale: string; preset: string; deviceType: string }
}) {
  const preset = params.preset
  const deviceType = params.deviceType as DeviceType

  if (!isValidLeaderboardRoute(preset, deviceType)) {
    redirect('/leaderboard/balanced/pc')
  }

  const [initialData, aggregatedData] = await Promise.all([
    fetchInitialLeaderboardData(preset, deviceType),
    getAggregatedLeaderboard(preset, deviceType, 50)
  ])

  return (
    <SampleLeaderboardClient
      preset={preset}
      deviceType={deviceType}
      initialData={initialData}
      aggregatedData={aggregatedData}
    />
  )
}
