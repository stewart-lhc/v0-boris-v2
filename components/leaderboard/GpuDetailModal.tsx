"use client"

import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import {
  TrendingUp,
  Activity,
  Target,
  Zap,
  Calendar,
  X,
  ExternalLink
} from 'lucide-react'
import {
  formatFps,
  formatStability,
  getVendorColor,
  getPerformanceRating
} from '@/lib/utils/gpu-utils'
import type { LeaderboardEntry, GpuDetailResponse } from '@/lib/types/leaderboard'

interface GpuDetailModalProps {
  gpuId: string | null
  onClose: () => void
}

export function GpuDetailModal({ gpuId, onClose }: GpuDetailModalProps) {
  const t = useTranslations('leaderboard.detail')
  const [data, setData] = useState<GpuDetailResponse['data'] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!gpuId) {
      setData(null)
      return
    }

    const fetchDetails = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch(`/api/leaderboard/${gpuId}`)
        const result = await response.json()

        if (!result.success) {
          throw new Error(result.message || 'Failed to fetch GPU details')
        }

        setData(result.data)
      } catch (err) {
        console.error('Error fetching GPU details:', err)
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    fetchDetails()
  }, [gpuId])

  if (!gpuId) return null

  const gpu = data?.gpu
  const perfRating = gpu ? getPerformanceRating(gpu.avgFps) : null

  return (
    <Dialog open={!!gpuId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={onClose} variant="outline">
              {t('close')}
            </Button>
          </div>
        )}

        {gpu && data && (
          <>
            {/* Header */}
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <span className="text-2xl">{gpu.gpuName}</span>
                <Badge
                  variant="outline"
                  className={`border ${getVendorColor(gpu.vendor)}`}
                >
                  {gpu.vendor}
                </Badge>
                {gpu.tier && gpu.tier !== 'Unknown' && (
                  <Badge variant="secondary">{gpu.tier}</Badge>
                )}
              </DialogTitle>
            </DialogHeader>

            {/* Performance Overview Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground">
                    {t('avgFps')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${perfRating?.color}`}>
                    {formatFps(gpu.avgFps)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {perfRating?.label}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground">
                    {t('maxFps')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-500">
                    {formatFps(gpu.maxFps)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t('peak')}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground">
                    {t('p95Fps')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-500">
                    {formatFps(gpu.p95Fps)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    95th percentile
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground">
                    {t('stability')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatStability(gpu.avgStability)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t('avgStability')}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Performance Breakdown Tabs */}
            <Tabs defaultValue="api" className="mt-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="api">{t('byApi')}</TabsTrigger>
                <TabsTrigger value="backend">{t('byBackend')}</TabsTrigger>
                <TabsTrigger value="os">{t('byOs')}</TabsTrigger>
                <TabsTrigger value="recent">{t('recentTests')}</TabsTrigger>
              </TabsList>

              {/* API Breakdown */}
              <TabsContent value="api" className="space-y-4">
                {data.breakdown.api.map((item) => (
                  <Card key={item.name}>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Badge>{item.name.toUpperCase()}</Badge>
                        <span className="text-sm text-muted-foreground">
                          ({item.metrics.sampleCount} {t('tests')})
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">{t('avgFps')}</p>
                          <p className="text-xl font-bold">{formatFps(item.metrics.avgFps)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{t('maxFps')}</p>
                          <p className="text-xl font-bold text-green-500">
                            {formatFps(item.metrics.maxFps || 0)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{t('stability')}</p>
                          <p className="text-xl font-bold">
                            {formatStability(item.metrics.avgStability || 0)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {data.breakdown.api.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">{t('noData')}</p>
                )}
              </TabsContent>

              {/* Backend Breakdown */}
              <TabsContent value="backend" className="space-y-4">
                {data.breakdown.backend.map((item) => (
                  <Card key={item.name}>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Badge variant="secondary">{item.name}</Badge>
                        <span className="text-sm text-muted-foreground">
                          ({item.metrics.sampleCount} {t('tests')})
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">{t('avgFps')}</p>
                          <p className="text-xl font-bold">{formatFps(item.metrics.avgFps)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{t('maxFps')}</p>
                          <p className="text-xl font-bold text-green-500">
                            {formatFps(item.metrics.maxFps || 0)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{t('stability')}</p>
                          <p className="text-xl font-bold">
                            {formatStability(item.metrics.avgStability || 0)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              {/* OS Breakdown */}
              <TabsContent value="os" className="space-y-4">
                {data.breakdown.os.map((item) => (
                  <Card key={item.name}>
                    <CardHeader>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Badge variant="outline">{item.name}</Badge>
                        <span className="text-sm text-muted-foreground">
                          ({item.metrics.sampleCount} {t('tests')})
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">{t('avgFps')}</p>
                          <p className="text-xl font-bold">{formatFps(item.metrics.avgFps)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{t('maxFps')}</p>
                          <p className="text-xl font-bold text-green-500">
                            {formatFps(item.metrics.maxFps || 0)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{t('stability')}</p>
                          <p className="text-xl font-bold">
                            {formatStability(item.metrics.avgStability || 0)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              {/* Recent Tests */}
              <TabsContent value="recent" className="space-y-2">
                {data.recentTests.slice(0, 10).map((test) => (
                  <Card key={test.id}>
                    <CardContent className="py-3">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-lg">
                              {formatFps(test.fps)} FPS
                            </span>
                            <Badge variant="secondary" className="text-xs">
                              {test.api.toUpperCase()}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {test.backend}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {test.os} • {test.browser}
                            {test.presetName && ` • ${test.presetName}`}
                          </p>
                        </div>
                        <div className="text-right text-sm text-muted-foreground">
                          {new Date(test.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
            </Tabs>

            {/* Similar GPUs */}
            {data.similarGpus && data.similarGpus.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-3">{t('similarGpus')}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.similarGpus.map((similarGpu) => (
                    <Card key={similarGpu.id} className="cursor-pointer hover:bg-accent/50">
                      <CardContent className="py-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{similarGpu.gpuName}</p>
                            <Badge
                              variant="outline"
                              className={`text-xs mt-1 border ${getVendorColor(similarGpu.vendor)}`}
                            >
                              {similarGpu.vendor}
                            </Badge>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold">
                              {formatFps(similarGpu.avgFps)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {similarGpu.sampleCount} {t('tests')}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Footer with metadata */}
            <div className="mt-6 pt-4 border-t flex items-center justify-between text-sm text-muted-foreground">
              <div>
                <Calendar className="inline h-4 w-4 mr-1" />
                {t('lastTested')}: {new Date(gpu.lastTested).toLocaleDateString()}
              </div>
              <div>
                {t('totalSamples')}: {gpu.sampleCount.toLocaleString()}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
