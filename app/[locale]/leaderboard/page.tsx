"use client"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/**
 * Leaderboard Root Page
 * Redirects to the default leaderboard view (Balanced preset, PC devices)
 */
export default function LeaderboardRootPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to default leaderboard: Balanced preset, PC devices
    router.replace('/leaderboard/balanced/pc')
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Loading leaderboard...</p>
      </div>
    </div>
  )
}
