"use client"

import { Search } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { useTranslations } from 'next-intl'
import type { GpuVendor } from '@/lib/utils/gpu-utils'
import type { SimpleFilterState } from '@/lib/types/leaderboard'

interface SimpleFiltersProps {
  filters: SimpleFilterState
  onFiltersChange: (filters: SimpleFilterState) => void
}

export function SimpleFilters({ filters, onFiltersChange }: SimpleFiltersProps) {
  const t = useTranslations('leaderboard.filters')

  const VENDORS: Array<{ value: GpuVendor | 'all'; label: string }> = [
    { value: 'all', label: t('allVendors') },
    { value: 'NVIDIA', label: t('nvidia') },
    { value: 'AMD', label: t('amd') },
    { value: 'Intel', label: t('intel') },
    { value: 'Apple', label: t('apple') },
    { value: 'ARM/Mobile', label: t('armMobile') },
    { value: 'Other', label: t('other') },
  ]
  const handleVendorChange = (value: string) => {
    onFiltersChange({
      ...filters,
      vendor: value as GpuVendor | 'all',
    })
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({
      ...filters,
      search: e.target.value,
    })
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      {/* Vendor Filter */}
      <Select value={filters.vendor} onValueChange={handleVendorChange}>
        <SelectTrigger className="w-full sm:w-[200px]">
          <SelectValue placeholder={t('allVendors')} />
        </SelectTrigger>
        <SelectContent>
          {VENDORS.map((vendor) => (
            <SelectItem key={vendor.value} value={vendor.value}>
              {vendor.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder={t('searchPlaceholder')}
          value={filters.search}
          onChange={handleSearchChange}
          className="pl-10"
        />
      </div>
    </div>
  )
}
