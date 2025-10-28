"use client"

import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Search, X, Filter, ChevronDown, ChevronUp } from 'lucide-react'
import type { GpuVendor } from '@/lib/utils/gpu-utils'
import type { FilterState, FilterOptions } from '@/lib/types/leaderboard'

interface FilterPanelProps {
  filters: FilterState
  availableFilters: FilterOptions
  onFiltersChange: (filters: FilterState) => void
  onReset: () => void
}

export function FilterPanel({
  filters,
  availableFilters,
  onFiltersChange,
  onReset
}: FilterPanelProps) {
  const t = useTranslations('leaderboard.filters')
  const [isExpanded, setIsExpanded] = useState(true)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [searchInput, setSearchInput] = useState(filters.search)

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      onFiltersChange({ ...filters, search: searchInput })
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  const toggleVendor = (vendor: GpuVendor) => {
    const newVendors = new Set(filters.vendors)
    if (newVendors.has(vendor)) {
      newVendors.delete(vendor)
    } else {
      newVendors.add(vendor)
    }
    onFiltersChange({ ...filters, vendors: newVendors })
  }

  const toggleApi = (api: 'webgl2' | 'webgpu') => {
    const newApis = new Set(filters.apis)
    if (newApis.has(api)) {
      newApis.delete(api)
    } else {
      newApis.add(api)
    }
    onFiltersChange({ ...filters, apis: newApis })
  }

  const toggleBackend = (backend: string) => {
    const newBackends = new Set(filters.backends)
    if (newBackends.has(backend)) {
      newBackends.delete(backend)
    } else {
      newBackends.add(backend)
    }
    onFiltersChange({ ...filters, backends: newBackends })
  }

  const toggleOs = (os: string) => {
    const newOs = new Set(filters.os)
    if (newOs.has(os)) {
      newOs.delete(os)
    } else {
      newOs.add(os)
    }
    onFiltersChange({ ...filters, os: newOs })
  }

  const toggleTier = (tier: string) => {
    const newTiers = new Set(filters.tiers)
    if (newTiers.has(tier)) {
      newTiers.delete(tier)
    } else {
      newTiers.add(tier)
    }
    onFiltersChange({ ...filters, tiers: newTiers })
  }

  const activeFilterCount =
    filters.vendors.size +
    filters.apis.size +
    filters.backends.size +
    filters.os.size +
    filters.tiers.size +
    (filters.search ? 1 : 0)

  const vendorColors: Record<GpuVendor, string> = {
    'NVIDIA': 'bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20',
    'AMD': 'bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20',
    'Intel': 'bg-blue-500/10 text-blue-500 border-blue-500/20 hover:bg-blue-500/20',
    'Apple': 'bg-gray-500/10 text-gray-400 border-gray-500/20 hover:bg-gray-500/20',
    'ARM/Mobile': 'bg-purple-500/10 text-purple-500 border-purple-500/20 hover:bg-purple-500/20',
    'Other': 'bg-gray-500/10 text-gray-500 border-gray-500/20 hover:bg-gray-500/20'
  }

  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        {/* Header with toggle */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">{t('title')}</h3>
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="ml-2">
                {activeFilterCount} {t('active')}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            {activeFilterCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onReset}
                className="text-muted-foreground"
              >
                <X className="h-4 w-4 mr-1" />
                {t('reset')}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {isExpanded && (
          <div className="space-y-4">
            {/* Search and Quick Filters Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Search */}
              <div className="relative lg:col-span-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder={t('searchPlaceholder')}
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="pl-10 w-full"
                />
              </div>

              {/* Quick Actions */}
              <div className="flex items-center justify-end space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onReset}
                  disabled={activeFilterCount === 0}
                >
                  <X className="h-4 w-4 mr-1" />
                  {t('reset')}
                </Button>
              </div>
            </div>

            {/* Primary Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Vendor Filter */}
              <div>
                <label className="text-sm font-medium mb-2 block">{t('vendor')}</label>
                <div className="flex flex-wrap gap-2 min-h-[32px]">
                  {availableFilters.vendors.map((vendor) => (
                    <Badge
                      key={vendor}
                      variant={filters.vendors.has(vendor) ? 'default' : 'outline'}
                      className={`cursor-pointer transition-colors border text-xs md:text-sm ${
                        filters.vendors.has(vendor)
                          ? vendorColors[vendor]
                          : 'hover:bg-accent'
                      }`}
                      onClick={() => toggleVendor(vendor)}
                    >
                      {vendor}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* API Filter */}
              <div>
                <label className="text-sm font-medium mb-2 block">{t('api')}</label>
                <div className="flex flex-wrap gap-2 min-h-[32px]">
                  {availableFilters.apis.map((api) => (
                    <Badge
                      key={api}
                      variant={filters.apis.has(api as any) ? 'default' : 'outline'}
                      className="cursor-pointer hover:bg-accent text-xs md:text-sm"
                      onClick={() => toggleApi(api as any)}
                    >
                      {api.toUpperCase()}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Backend Filter */}
              {availableFilters.backends.length > 0 && (
                <div>
                  <label className="text-sm font-medium mb-2 block">{t('backend')}</label>
                  <div className="flex flex-wrap gap-2 min-h-[32px]">
                    {availableFilters.backends.map((backend) => (
                      <Badge
                        key={backend}
                        variant={filters.backends.has(backend) ? 'default' : 'outline'}
                        className="cursor-pointer hover:bg-accent text-xs md:text-sm"
                        onClick={() => toggleBackend(backend)}
                      >
                        {backend}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Secondary Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* OS Filter */}
              {availableFilters.osOptions.length > 0 && (
                <div>
                  <label className="text-sm font-medium mb-2 block">{t('os')}</label>
                  <div className="flex flex-wrap gap-2 min-h-[32px]">
                    {availableFilters.osOptions.slice(0, 6).map((os) => (
                      <Badge
                        key={os}
                        variant={filters.os.has(os) ? 'default' : 'outline'}
                        className="cursor-pointer hover:bg-accent text-xs md:text-sm"
                        onClick={() => toggleOs(os)}
                      >
                        {os}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Tier Filter */}
              {availableFilters.tiers.length > 0 && (
                <div>
                  <label className="text-sm font-medium mb-2 block">{t('tier')}</label>
                  <div className="flex flex-wrap gap-2 min-h-[32px]">
                    {availableFilters.tiers.map((tier) => (
                      <Badge
                        key={tier}
                        variant={filters.tiers.has(tier) ? 'default' : 'outline'}
                        className="cursor-pointer hover:bg-accent text-xs md:text-sm"
                        onClick={() => toggleTier(tier)}
                      >
                        {tier}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Performance Level Filter */}
              <div>
                <label className="text-sm font-medium mb-2 block">{t('performanceLevel')}</label>
                <div className="flex flex-wrap gap-2 min-h-[32px]">
                  {['Entry', 'Mid', 'High', 'Enthusiast', 'Ultra'].map((level) => (
                    <Badge
                      key={level}
                      variant={filters.performanceLevels?.has(level) ? 'default' : 'outline'}
                      className="cursor-pointer hover:bg-accent text-xs md:text-sm"
                      onClick={() => {
                        const newLevels = new Set(filters.performanceLevels || [])
                        if (newLevels.has(level)) {
                          newLevels.delete(level)
                        } else {
                          newLevels.add(level)
                        }
                        onFiltersChange({ ...filters, performanceLevels: newLevels })
                      }}
                    >
                      {level}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Advanced Filters Section - Collapsible on mobile */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-muted-foreground">{t('advancedFilters')}</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  className="md:hidden"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                >
                  {showAdvanced ? t('hide') : t('show')}
                </Button>
              </div>

              <div className={`${showAdvanced ? 'block' : 'hidden'} md:block`}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* GPU Series Filter */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">{t('gpuSeries')}</label>
                    <div className="flex flex-wrap gap-2 min-h-[32px]">
                      {['GeForce', 'Quadro', 'Radeon', 'Ryzen', 'Arc', 'Apple', 'Mobile'].map((series) => (
                        <Badge
                          key={series}
                          variant={filters.gpuSeries?.has(series) ? 'default' : 'outline'}
                          className="cursor-pointer hover:bg-accent text-xs md:text-sm"
                          onClick={() => {
                            const newSeries = new Set(filters.gpuSeries || [])
                            if (newSeries.has(series)) {
                              newSeries.delete(series)
                            } else {
                              newSeries.add(series)
                            }
                            onFiltersChange({ ...filters, gpuSeries: newSeries })
                          }}
                        >
                          {series}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Architecture Filter */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">{t('architecture')}</label>
                    <div className="flex flex-wrap gap-2 min-h-[32px]">
                      {['Turing', 'Ampere', 'RDNA2', 'RDNA3', 'Ada Lovelace', 'Blackwell', 'Other'].map((arch) => (
                        <Badge
                          key={arch}
                          variant={filters.architectures?.has(arch) ? 'default' : 'outline'}
                          className="cursor-pointer hover:bg-accent text-xs md:text-sm"
                          onClick={() => {
                            const newArchs = new Set(filters.architectures || [])
                            if (newArchs.has(arch)) {
                              newArchs.delete(arch)
                            } else {
                              newArchs.add(arch)
                            }
                            onFiltersChange({ ...filters, architectures: newArchs })
                          }}
                        >
                          {arch}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Market Segment Filter */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">{t('marketSegment')}</label>
                    <div className="flex flex-wrap gap-2 min-h-[32px]">
                      {['Consumer', 'Professional', 'Workstation', 'Mobile', 'Embedded'].map((segment) => (
                        <Badge
                          key={segment}
                          variant={filters.marketSegments?.has(segment) ? 'default' : 'outline'}
                          className="cursor-pointer hover:bg-accent text-xs md:text-sm"
                          onClick={() => {
                            const newSegments = new Set(filters.marketSegments || [])
                            if (newSegments.has(segment)) {
                              newSegments.delete(segment)
                            } else {
                              newSegments.add(segment)
                            }
                            onFiltersChange({ ...filters, marketSegments: newSegments })
                          }}
                        >
                          {segment}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Range Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t">
              {/* Date Range */}
              <div>
                <label className="text-sm font-medium mb-2 block">{t('dateRange')}</label>
                <Select
                  value={filters.dateRange}
                  onValueChange={(value: any) => onFiltersChange({ ...filters, dateRange: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">{t('last7Days')}</SelectItem>
                    <SelectItem value="30d">{t('last30Days')}</SelectItem>
                    <SelectItem value="90d">{t('last90Days')}</SelectItem>
                    <SelectItem value="all">{t('allTime')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Min Samples */}
              <div>
                <label className="text-sm font-medium mb-2 block">
                  {t('minSamples')}: {filters.minSamples}
                </label>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={filters.minSamples}
                  onChange={(e) => onFiltersChange({
                    ...filters,
                    minSamples: parseInt(e.target.value)
                  })}
                  className="w-full"
                />
              </div>

              {/* FPS Range Filter */}
              <div>
                <label className="text-sm font-medium mb-2 block">{t('minFps')}</label>
                <input
                  type="range"
                  min="0"
                  max="240"
                  step="10"
                  value={filters.minFps || 0}
                  onChange={(e) => onFiltersChange({
                    ...filters,
                    minFps: parseInt(e.target.value)
                  })}
                  className="w-full"
                />
                <div className="text-xs text-muted-foreground mt-1">
                  {filters.minFps || 0}+ FPS
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
