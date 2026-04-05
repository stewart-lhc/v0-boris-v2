"use client"

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { Footer } from '@/components/footer'
import { LeaderboardTopAdBanner, LeaderboardMidAdBanner } from '@/components/ads'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, RefreshCw, Trophy, Medal } from 'lucide-react'
import { Link } from '@/navigation'
import { MobileFilterSheet } from '@/components/leaderboard/MobileFilterSheet'
import {
  getValidPresets,
  getValidDeviceTypes,
  denormalizePresetName,
  type DeviceType
} from '@/lib/utils/device-detection'
import type { SampleLeaderboardResponse } from '@/lib/types/leaderboard'
import type { AggregatedLeaderboardResult } from '@/lib/data/leaderboard-aggregate'

type SampleLeaderboardClientProps = {
  preset: string
  deviceType: DeviceType
  initialData?: SampleLeaderboardResponse['data'] | null
  aggregatedData?: AggregatedLeaderboardResult
}

export function SampleLeaderboardClient({
  preset,
  deviceType,
  initialData = null,
  aggregatedData
}: SampleLeaderboardClientProps) {
  const t = useTranslations('leaderboard')
  const initialLoadRef = useRef(true)

  // State management
  const [data, setData] = useState<SampleLeaderboardResponse['data'] | null>(initialData)
  const [loading, setLoading] = useState(!initialData)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [isSeoExpanded, setIsSeoExpanded] = useState(false)
  const [showAll, setShowAll] = useState(false) // Fair competition filter
  const pageSize = 50

  // Reset when route changes
  useEffect(() => {
    initialLoadRef.current = true
    setData(initialData)
    setLoading(!initialData)
    setError(null)
    setCurrentPage(1)
    setShowAll(false)
  }, [preset, deviceType, initialData])

  // Fetch leaderboard data
  const fetchLeaderboard = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()
      params.append('preset', preset)
      params.append('deviceType', deviceType)
      params.append('page', currentPage.toString())
      params.append('limit', pageSize.toString())
      if (showAll) {
        params.append('showAll', 'true')
      }

      const response = await fetch(`/api/leaderboard/samples?${params.toString()}`)
      const result: SampleLeaderboardResponse = await response.json()

      if (!result.success) {
        throw new Error(result.data ? 'Failed to fetch leaderboard' : 'Unknown error')
      }

      setData(result.data)
    } catch (err) {
      console.error('Error fetching leaderboard:', err)
      setError(err instanceof Error ? err.message : 'Failed to load leaderboard')
    } finally {
      setLoading(false)
    }
  }, [preset, deviceType, currentPage, pageSize, showAll])

  // Fetch on mount and when dependencies change
  useEffect(() => {
    if (initialLoadRef.current) {
      initialLoadRef.current = false
      if (initialData) {
        return
      }
    }
    fetchLeaderboard()
  }, [fetchLeaderboard, initialData])

  // Clean medal styling for top 3 ranks
  const getRankDisplay = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="flex items-center gap-2">
          <Medal className="h-5 w-5 fill-yellow-400 text-yellow-600" />
          <span className="font-bold text-yellow-600">1</span>
        </div>
      )
    }
    if (rank === 2) {
      return (
        <div className="flex items-center gap-2">
          <Medal className="h-5 w-5 fill-gray-400 text-gray-600" />
          <span className="font-bold text-gray-600">2</span>
        </div>
      )
    }
    if (rank === 3) {
      return (
        <div className="flex items-center gap-2">
          <Medal className="h-5 w-5 fill-orange-500 text-orange-700" />
          <span className="font-bold text-orange-700">3</span>
        </div>
      )
    }
    return <span className="text-muted-foreground font-medium font-mono">#{rank}</span>
  }

  // Handle page change
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Preset display name
  const presetDisplay = denormalizePresetName(preset)
  const deviceDisplay = deviceType === 'phone' ? '📱 Mobile' : '💻 Desktop'
  const deviceSeoLabel = deviceType === 'phone' ? 'mobile devices' : 'desktop computers'
  const aggregatedEntries = aggregatedData?.entries ?? []

  return (
    <div className="min-h-screen bg-background">

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="mb-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Trophy className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold">{t('title')}</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            {t('description')}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {presetDisplay} • {deviceDisplay}
          </p>
        </div>

        {aggregatedEntries.length > 0 && (
          <div className="mb-8">
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <span>
                Generated at: {aggregatedData?.generatedAt ?? '—'}
              </span>
              <span>
                Latest sample update: {aggregatedData?.latestSampleAt ?? '—'}
              </span>
            </div>
            <div className="mt-4 bg-card border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Rank</th>
                      <th className="px-4 py-3 text-left font-medium">GPU</th>
                      <th className="px-4 py-3 text-right font-medium">Median FPS (p50)</th>
                      <th className="px-4 py-3 text-right font-medium">p10 / p90</th>
                      <th className="px-4 py-3 text-right font-medium">Samples (N)</th>
                      <th className="px-4 py-3 text-right font-medium">Last Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aggregatedEntries.map(entry => (
                      <tr key={entry.gpuName} className="border-b">
                        <td className="px-4 py-3 font-mono text-muted-foreground">#{entry.rank}</td>
                        <td className="px-4 py-3">
                          <div className="font-medium">{entry.gpuName}</div>
                          <div className="text-xs text-muted-foreground">{entry.vendor}</div>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-primary">
                          {entry.p50Fps.toFixed(1)}
                        </td>
                        <td className="px-4 py-3 text-right text-muted-foreground">
                          {entry.p10Fps.toFixed(1)} / {entry.p90Fps.toFixed(1)}
                        </td>
                        <td className="px-4 py-3 text-right">{entry.sampleCount}</td>
                        <td className="px-4 py-3 text-right text-muted-foreground">
                          {entry.updatedAt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Top Ad Banner */}
        <LeaderboardTopAdBanner />

        {/* Static SEO Content - Collapsible for Better UX */}
        <div className="mb-6">
          <div className="flex justify-center">
            <div className="bg-muted/20 rounded-lg border border-border/50 w-full max-w-5xl">
            <button
              onClick={() => setIsSeoExpanded(!isSeoExpanded)}
              className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-muted/30 transition-colors rounded-t-lg"
            >
              <span className="text-sm font-medium text-muted-foreground">
                📊 {t('seoContent.aboutRankings', { preset })}
              </span>
              <span className="text-xs text-muted-foreground">
                {isSeoExpanded ? '▲ ' + t('seoContent.clickToCollapse') : '▼ ' + t('seoContent.clickToExpand')}
              </span>
            </button>

            {isSeoExpanded && (
              <div className="bg-muted/30 px-6 py-4 rounded-b-lg">
                <div className="space-y-4 text-muted-foreground text-sm">
                  <p className="leading-relaxed">
                    {t('seoContent.welcomeText', {
                      preset: presetDisplay.toLowerCase(),
                      device: deviceSeoLabel
                    })}
                  </p>

                  <div>
                    <h3 className="text-base font-semibold text-foreground mt-4 mb-2">{t('seoContent.whatMakesValuable')}</h3>
                    <p className="leading-relaxed">
                      {t('aboutContent.whatMakesValuable', { preset: presetDisplay.toLowerCase() })}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-foreground mt-4 mb-2">{t('seoContent.understandingResults')}</h3>
                    <p className="leading-relaxed">
                      {t('aboutContent.understandingResults')}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-foreground mt-4 mb-2">{t('seoContent.testingMethodology')}</h3>
                    <p className="leading-relaxed">
                      {t('aboutContent.testingMethodology', { preset: presetDisplay.toLowerCase() })}
                    </p>
                  </div>
                </div>
              </div>
            )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs / Mobile Filter */}
        <div className="mb-6">
          {/* Mobile: Compact Filter Sheet */}
          <div className="md:hidden max-w-2xl mx-auto">
            <MobileFilterSheet
              currentPreset={preset}
              currentDeviceType={deviceType}
            />
          </div>

          {/* Desktop: Traditional Tabs */}
          <div className="hidden md:flex flex-col lg:flex-row lg:items-center lg:justify-center gap-6">
            {/* Preset Tabs */}
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">{t('qualityPreset')}</p>
              <div className="flex gap-2 flex-wrap justify-center">
                {getValidPresets().map((p) => (
                  <Link key={p} href={`/leaderboard/${p}/${deviceType}`}>
                    <Button
                      variant={p === preset ? 'default' : 'outline'}
                      size="sm"
                    >
                      {t(`presets.${p}`)}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>

            {/* Device Type Tabs */}
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">{t('deviceType')}</p>
              <div className="flex gap-2 justify-center">
                {getValidDeviceTypes().map((d) => (
                  <Link key={d} href={`/leaderboard/${preset}/${d}`}>
                    <Button
                      variant={d === deviceType ? 'default' : 'outline'}
                      size="sm"
                    >
                      {t(`deviceTypes.${d}`)}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Fair Competition Toggle */}
        <div className="flex justify-center mb-4">
          <div className="flex items-center gap-3 bg-muted/30 rounded-lg px-4 py-2 border">
            <span className="text-sm text-muted-foreground">
              {showAll ? t('fairCompetition.showAll') : t('fairCompetition.fairMode')}
            </span>
            <button
              onClick={() => {
                setShowAll(!showAll)
                setCurrentPage(1)
              }}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                showAll ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition-transform ${
                  showAll ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-xs text-muted-foreground max-w-[200px]">
              {showAll
                ? t('fairCompetition.showAllDescription')
                : t('fairCompetition.fairModeDescription')}
            </span>
          </div>
        </div>

        {/* Stats Cards */}
        {data && (
          <>
            {/* Desktop: 4 cards grid - Centered */}
            <div className="hidden md:flex justify-center mb-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 max-w-4xl w-full">
                <div className="bg-card border rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">{t('seoContent.totalSubmissions')}</p>
                  <p className="text-2xl font-bold">{data.stats.totalSubmissions}</p>
                </div>
                <div className="bg-card border rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">{t('seoContent.topFps')}</p>
                  <p className="text-2xl font-bold text-primary">{data.stats.topFps.toFixed(1)}</p>
                </div>
                <div className="bg-card border rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">{t('seoContent.averageFps')}</p>
                  <p className="text-2xl font-bold">{data.stats.avgFps.toFixed(1)}</p>
                </div>
                <div className="bg-card border rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">{t('seoContent.topGpu')}</p>
                  <p className="text-lg font-bold truncate" title={data.stats.topGpu}>
                    {data.stats.topGpu}
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile: Only 2 important cards in same row - Centered */}
            <div className="md:hidden flex justify-center mb-6">
              <div className="grid grid-cols-2 gap-4 max-w-sm w-full">
                <div className="bg-card border rounded-lg p-4">
                  <p className="text-xs text-muted-foreground">{t('seoContent.totalSubmissions')}</p>
                  <p className="text-xl font-bold">{data.stats.totalSubmissions}</p>
                </div>
                <div className="bg-card border rounded-lg p-4">
                  <p className="text-xs text-muted-foreground">{t('seoContent.averageFps')}</p>
                  <p className="text-xl font-bold text-primary">{data.stats.avgFps.toFixed(1)}</p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <RefreshCw className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-muted-foreground">{t('seoContent.loadingRankings')}</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={fetchLeaderboard} variant="outline">
              {t('retry')}
            </Button>
          </div>
        )}

        {/* Leaderboard Table */}
        {data && !loading && !error && (
          <>
            <div className="flex justify-center mb-6">
              <div className="bg-card border rounded-lg overflow-hidden w-full max-w-5xl">
                <div className="overflow-x-auto">
                  <table className="w-full">
                  <thead className="bg-muted/50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">{t('table.rank')}</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">{t('table.gpuModel')}</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">ID</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">FPS</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">{t('table.stability')}</th>
                      <th className="px-4 py-3 text-center text-sm font-medium">{t('table.apiSupport')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.entries.map((entry, index) => (
                      <React.Fragment key={entry.id}>
                        <tr
                          className={`border-b hover:bg-muted/30 transition-all ${
                            entry.rank === 1
                              ? 'bg-gradient-to-r from-yellow-50/10 to-transparent border-l-4 border-yellow-400 shadow-sm'
                              : entry.rank === 2
                              ? 'bg-gradient-to-r from-gray-50/10 to-transparent border-l-4 border-gray-300'
                              : entry.rank === 3
                              ? 'bg-gradient-to-r from-orange-50/10 to-transparent border-l-4 border-orange-400'
                              : ''
                          }`}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center">
                              {getRankDisplay(entry.rank)}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-sm">{entry.gpuName}</p>
                              {/* Only show vendor if it's not already included in gpuName */}
                              {!entry.gpuName.toLowerCase().startsWith(entry.vendor.toLowerCase()) && (
                                <p className="text-xs text-muted-foreground">{entry.vendor}</p>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs font-mono text-muted-foreground bg-muted/50 px-2 py-1 rounded">
                              {entry.userIdShort}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="font-bold text-primary">
                              {entry.fps.toFixed(1)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="text-sm">
                              {entry.stability.toFixed(1)}%
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded">
                              {entry.api.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                        {/* Insert ad after every 5 entries */}
                        {(index + 1) % 5 === 0 && index + 1 < data.entries.length && (
                          <tr key={`ad-${index}`}>
                            <td colSpan={6} className="p-0">
                              <LeaderboardMidAdBanner />
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

            {/* Pagination */}
            {data.pagination.pages > 1 && (
              <div className="flex flex-col items-center gap-4">
                <div className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * pageSize + 1} -{' '}
                  {Math.min(currentPage * pageSize, data.pagination.total)} of{' '}
                  {data.pagination.total} submissions
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={!data.pagination.hasPrev}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    {t('previous')}
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, data.pagination.pages) }, (_, i) => {
                      let pageNum: number
                      if (data.pagination.pages <= 5) {
                        pageNum = i + 1
                      } else if (currentPage <= 3) {
                        pageNum = i + 1
                      } else if (currentPage >= data.pagination.pages - 2) {
                        pageNum = data.pagination.pages - 4 + i
                      } else {
                        pageNum = currentPage - 2 + i
                      }

                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => handlePageChange(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      )
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={!data.pagination.hasNext}
                  >
                    {t('next')}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}
