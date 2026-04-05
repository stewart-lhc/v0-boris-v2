import { redirect } from 'next/navigation'

/**
 * Leaderboard Root Page
 * Redirects to the default leaderboard view (Balanced preset, PC devices)
 */
export default function LeaderboardRootPage() {
  redirect('/leaderboard/balanced/pc')
}
