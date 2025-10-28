"use client"

import { useTranslations } from 'next-intl'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, Database, Clock, Trophy } from 'lucide-react'
import type { LeaderboardStats } from '@/lib/types/leaderboard'

interface StatsCardsProps {
  stats: LeaderboardStats
}

export function StatsCards({ stats }: StatsCardsProps) {
  const t = useTranslations('leaderboard.stats')

  const formatLastUpdate = (date: Date) => {
    const now = new Date()
    const diffMs = now.getTime() - new Date(date).getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 60) {
      return `${diffMins} ${t('minutesAgo')}`
    } else if (diffHours < 24) {
      return `${diffHours} ${t('hoursAgo')}`
    } else {
      return `${diffDays} ${t('daysAgo')}`
    }
  }

  const cards = [
    {
      title: t('totalGpus'),
      value: stats.totalGpus.toLocaleString(),
      icon: Trophy,
      description: t('uniqueGpuModels'),
      color: 'text-primary'
    },
    {
      title: t('totalTests'),
      value: stats.totalTests.toLocaleString(),
      icon: Database,
      description: t('benchmarkSamples'),
      color: 'text-blue-500'
    },
    {
      title: t('avgFps'),
      value: stats.avgFps.toFixed(1),
      icon: TrendingUp,
      description: t('acrossAllGpus'),
      color: 'text-green-500'
    },
    {
      title: t('lastUpdate'),
      value: formatLastUpdate(stats.lastUpdate),
      icon: Clock,
      description: t('mostRecentTest'),
      color: 'text-purple-500'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <Card key={index} className="relative overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {card.description}
              </p>
            </CardContent>
            {/* Decorative gradient */}
            <div className={`absolute bottom-0 left-0 right-0 h-1 ${card.color} opacity-20`} />
          </Card>
        )
      })}
    </div>
  )
}
