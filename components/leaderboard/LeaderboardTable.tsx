"use client"

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Info,
  TrendingUp,
  Medal
} from 'lucide-react'
import {
  formatFps,
  formatStability,
  getVendorColor,
  getPerformanceRating
} from '@/lib/utils/gpu-utils'
import type { LeaderboardEntry, SortState } from '@/lib/types/leaderboard'

interface LeaderboardTableProps {
  entries: LeaderboardEntry[]
  sortState: SortState
  onSort: (column: keyof LeaderboardEntry) => void
  onRowClick: (entry: LeaderboardEntry) => void
}

export function LeaderboardTable({
  entries,
  sortState,
  onSort,
  onRowClick
}: LeaderboardTableProps) {
  const t = useTranslations('leaderboard.table')

  const getSortIcon = (column: keyof LeaderboardEntry) => {
    if (sortState.column !== column) {
      return <ArrowUpDown className="h-4 w-4" />
    }
    return sortState.direction === 'desc' ? (
      <ArrowDown className="h-4 w-4" />
    ) : (
      <ArrowUp className="h-4 w-4" />
    )
  }

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <div className="absolute inset-0 bg-yellow-400 rounded-full blur-md opacity-60 animate-pulse"></div>
            <Medal className="h-6 w-6 fill-yellow-400 text-yellow-600 relative" />
          </div>
          <span className="font-bold text-lg bg-gradient-to-b from-yellow-300 to-yellow-600 bg-clip-text text-transparent">1</span>
        </div>
      )
    }
    if (rank === 2) {
      return (
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <div className="absolute inset-0 bg-gray-300 rounded-full blur-sm opacity-40"></div>
            <Medal className="h-6 w-6 fill-gray-300 text-gray-600 relative" />
          </div>
          <span className="font-bold text-lg bg-gradient-to-b from-gray-200 to-gray-500 bg-clip-text text-transparent">2</span>
        </div>
      )
    }
    if (rank === 3) {
      return (
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <div className="absolute inset-0 bg-orange-500 rounded-full blur-sm opacity-50"></div>
            <Medal className="h-6 w-6 fill-orange-500 text-orange-700 relative" />
          </div>
          <span className="font-bold text-lg bg-gradient-to-b from-orange-400 to-orange-700 bg-clip-text text-transparent">3</span>
        </div>
      )
    }
    return <span className="text-muted-foreground font-medium">#{rank}</span>
  }

  const SortableHeader = ({
    column,
    label
  }: {
    column: keyof LeaderboardEntry
    label: string
  }) => (
    <TableHead>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onSort(column)}
        className="h-8 flex items-center gap-2"
      >
        {label}
        {getSortIcon(column)}
      </Button>
    </TableHead>
  )

  return (
    <Card>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">{t('rank')}</TableHead>
              <SortableHeader column="gpuName" label={t('gpuModel')} />
              <TableHead className="w-[120px]">{t('vendor')}</TableHead>
              <SortableHeader column="avgFps" label={t('avgFps')} />
              <SortableHeader column="avgStability" label={t('stability')} />
              <TableHead className="w-[100px]">{t('apiSupport')}</TableHead>
              <SortableHeader column="sampleCount" label={t('tests')} />
              <TableHead className="w-[100px]">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  {t('noResults')}
                </TableCell>
              </TableRow>
            ) : (
              entries.map((entry) => {
                const perfRating = getPerformanceRating(entry.avgFps)
                return (
                  <TableRow
                    key={entry.id}
                    className={`cursor-pointer hover:bg-accent/50 transition-all ${
                      entry.overallRank === 1
                        ? 'bg-gradient-to-r from-yellow-50/10 to-transparent border-l-2 border-yellow-400 shadow-sm'
                        : entry.overallRank === 2
                        ? 'bg-gradient-to-r from-gray-50/10 to-transparent border-l-2 border-gray-300'
                        : entry.overallRank === 3
                        ? 'bg-gradient-to-r from-orange-50/10 to-transparent border-l-2 border-orange-400'
                        : ''
                    }`}
                    onClick={() => onRowClick(entry)}
                  >
                    {/* Rank */}
                    <TableCell className="font-medium">
                      {getRankBadge(entry.overallRank)}
                    </TableCell>

                    {/* GPU Name */}
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{entry.gpuName}</div>
                        {entry.series && entry.series !== 'Other' && (
                          <div className="text-xs text-muted-foreground">
                            {entry.series}
                          </div>
                        )}
                        {entry.tier && entry.tier !== 'Unknown' && (
                          <Badge variant="outline" className="text-xs">
                            {entry.tier}
                          </Badge>
                        )}
                      </div>
                    </TableCell>

                    {/* Vendor */}
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`border ${getVendorColor(entry.vendor)}`}
                      >
                        {entry.vendor}
                      </Badge>
                    </TableCell>

                    {/* Avg FPS */}
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-lg font-bold ${perfRating.color}`}>
                            {formatFps(entry.avgFps)}
                          </span>
                          <span className="text-xs">{perfRating.emoji}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {t('range')}: {formatFps(entry.minFps)} - {formatFps(entry.maxFps)}
                        </div>
                      </div>
                    </TableCell>

                    {/* Stability */}
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">
                          {formatStability(entry.avgStability)}
                        </div>
                        {/* Stability bar */}
                        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              entry.avgStability >= 95
                                ? 'bg-green-500'
                                : entry.avgStability >= 90
                                ? 'bg-blue-500'
                                : entry.avgStability >= 80
                                ? 'bg-yellow-500'
                                : 'bg-red-500'
                            }`}
                            style={{ width: `${entry.avgStability}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>

                    {/* API Support */}
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        {entry.byApi.webgl2 && (
                          <Badge variant="secondary" className="text-xs">
                            WebGL2
                          </Badge>
                        )}
                        {entry.byApi.webgpu && (
                          <Badge variant="secondary" className="text-xs">
                            WebGPU
                          </Badge>
                        )}
                      </div>
                    </TableCell>

                    {/* Tests Count */}
                    <TableCell className="text-center">
                      <div className="space-y-1">
                        <div className="font-medium">{entry.sampleCount.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">
                          {t('samples')}
                        </div>
                      </div>
                    </TableCell>

                    {/* Actions */}
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          onRowClick(entry)
                        }}
                      >
                        <Info className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  )
}
