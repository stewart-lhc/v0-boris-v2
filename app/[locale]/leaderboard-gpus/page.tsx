"use client"

import { useState, useEffect, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { Footer } from '@/components/footer'
import { SimpleFilters } from '@/components/leaderboard/SimpleFilters'
import { StatsCards } from '@/components/leaderboard/StatsCards'
import { SimpleLeaderboardTable } from '@/components/leaderboard/SimpleLeaderboardTable'
import { GpuDetailModal } from '@/components/leaderboard/GpuDetailModal'
import { ContentAdBanner, ContentAdBannerAlt } from '@/components/ads'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react'
import type {
  LeaderboardEntry,
  LeaderboardResponse,
  SimpleFilterState,
  SortState
} from '@/lib/types/leaderboard'
import type { GpuVendor } from '@/lib/utils/gpu-utils'

export default function SimpleLeaderboardPage() {
  const t = useTranslations('leaderboard')

  // State management
  const [data, setData] = useState<LeaderboardResponse['data'] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedGpuId, setSelectedGpuId] = useState<string | null>(null)

  // Simplified filter state (vendor + search only)
  const [filters, setFilters] = useState<SimpleFilterState>({
    vendor: 'all',
    search: '',
  })

  // Sort state
  const [sortState, setSortState] = useState<SortState>({
    column: 'avgFps',
    direction: 'desc'
  })

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 50

  // Fetch leaderboard data
  const fetchLeaderboard = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      // Build query parameters (simplified)
      const params = new URLSearchParams()

      if (filters.vendor !== 'all') {
        params.append('vendor', filters.vendor)
      }
      if (filters.search) {
        params.append('search', filters.search)
      }
      params.append('page', currentPage.toString())
      params.append('limit', pageSize.toString())
      params.append('sortBy', sortState.column || 'avgFps')
      params.append('sortOrder', sortState.direction)

      const response = await fetch(`/api/leaderboard?${params.toString()}`)
      const result: LeaderboardResponse = await response.json()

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
  }, [filters, sortState, currentPage, pageSize])

  // Fetch on mount and when dependencies change
  useEffect(() => {
    fetchLeaderboard()
  }, [fetchLeaderboard])

  // Handle filter changes
  const handleFiltersChange = (newFilters: SimpleFilterState) => {
    setFilters(newFilters)
    setCurrentPage(1) // Reset to first page when filters change
  }

  // Handle sort
  const handleSort = (column: keyof LeaderboardEntry) => {
    setSortState((prev) => ({
      column,
      direction:
        prev.column === column && prev.direction === 'desc' ? 'asc' : 'desc'
    }))
    setCurrentPage(1) // Reset to first page when sort changes
  }

  // Handle row click
  const handleRowClick = (entry: LeaderboardEntry) => {
    setSelectedGpuId(entry.id)
  }

  // Handle page change
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-background">

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-2">{t('title')}</h1>
          <p className="text-lg text-muted-foreground">{t('description')}</p>
        </div>

        {/* Stats Cards */}
        {data && <div className="flex justify-center mb-6"><StatsCards stats={data.stats} /></div>}

        {/* Simplified Filter Panel */}
        <div className="flex justify-center mb-8">
          <SimpleFilters
            filters={filters}
            onFiltersChange={handleFiltersChange}
          />
        </div>

        <ContentAdBanner />

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <RefreshCw className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-muted-foreground">{t('loading')}</p>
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

        {/* External GPU Benchmark Resources */}
        {!loading && !error && (
          <div className="max-w-7xl mx-auto mb-8">
            <div className="bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-lg p-6 border border-border/50">
              <h3 className="text-lg font-semibold mb-4">{t('resources.title')}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t('resources.description')}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <a
                  href="https://www.3dmark.com/benchmarks/gpu/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-orange-500/10 hover:bg-orange-500/20 rounded-lg transition-colors border border-orange-500/20"
                >
                  <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center">
                    <span className="text-white font-bold text-xs">3D</span>
                  </div>
                  <div>
                    <p className="font-semibold text-orange-700 text-sm">{t('resources.3dmark.name')}</p>
                    <p className="text-xs text-orange-600">{t('resources.3dmark.description')}</p>
                  </div>
                </a>
                <a
                  href="https://www.tomshardware.com/reviews/gpus,1.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg transition-colors border border-blue-500/20"
                >
                  <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center">
                    <span className="text-white font-bold text-xs">TH</span>
                  </div>
                  <div>
                    <p className="font-semibold text-blue-700 text-sm">{t('resources.tomsHardware.name')}</p>
                    <p className="text-xs text-blue-600">{t('resources.tomsHardware.description')}</p>
                  </div>
                </a>
                <a
                  href="https://www.gamersnexus.net/gpu-reviews/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-purple-500/10 hover:bg-purple-500/20 rounded-lg transition-colors border border-purple-500/20"
                >
                  <div className="w-8 h-8 bg-purple-500 rounded flex items-center justify-center">
                    <span className="text-white font-bold text-xs">GN</span>
                  </div>
                  <div>
                    <p className="font-semibold text-purple-700 text-sm">{t('resources.gamersNexus.name')}</p>
                    <p className="text-xs text-purple-600">{t('resources.gamersNexus.description')}</p>
                  </div>
                </a>
                <a
                  href="https://gpu.userbenchmark.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 bg-green-500/10 hover:bg-green-500/20 rounded-lg transition-colors border border-green-500/20"
                >
                  <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center">
                    <span className="text-white font-bold text-xs">UB</span>
                  </div>
                  <div>
                    <p className="font-semibold text-green-700 text-sm">{t('resources.userBenchmark.name')}</p>
                    <p className="text-xs text-green-600">{t('resources.userBenchmark.description')}</p>
                  </div>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Leaderboard Table */}
        {data && !loading && !error && (
          <>
            <div className="flex justify-center">
              <div className="w-full max-w-6xl">
                <SimpleLeaderboardTable
                  entries={data.entries}
                  sortState={sortState}
                  onSort={handleSort}
                  onRowClick={handleRowClick}
                />
              </div>
            </div>

            {/* Pagination */}
            {data.pagination.pages > 1 && (
              <div className="flex flex-col items-center gap-4 mt-6">
                <div className="text-sm text-muted-foreground">
                  {t('showing')} {(currentPage - 1) * pageSize + 1} -{' '}
                  {Math.min(currentPage * pageSize, data.pagination.total)} {t('of')}{' '}
                  {data.pagination.total} {t('gpus')}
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

            <ContentAdBannerAlt />
          </>
        )}
      </main>

      <Footer />

      {/* GPU Detail Modal */}
      <GpuDetailModal
        gpuId={selectedGpuId}
        onClose={() => setSelectedGpuId(null)}
      />
    </div>
  )
}
