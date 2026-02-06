import { redirect } from 'next/navigation'
import { SampleLeaderboardClient } from '@/components/leaderboard/SampleLeaderboardClient'
import { getAggregatedLeaderboard } from '@/lib/data/leaderboard-aggregate'
import {
  isValidLeaderboardRoute,
  type DeviceType
} from '@/lib/utils/device-detection'
import type { SampleLeaderboardResponse } from '@/lib/types/leaderboard'

const initialData: SampleLeaderboardResponse['data'] | null = null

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

  const aggregatedData = await getAggregatedLeaderboard(preset, deviceType, 50)

  return (
    <SampleLeaderboardClient
      preset={preset}
      deviceType={deviceType}
      initialData={initialData}
      aggregatedData={aggregatedData}
    />
  )
}
