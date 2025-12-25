"use client"

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Filter, Check } from 'lucide-react'
import { Link } from '@/navigation'
import { getValidPresets, getValidDeviceTypes, denormalizePresetName, type DeviceType } from '@/lib/utils/device-detection'
import { cn } from '@/lib/utils'

interface MobileFilterSheetProps {
  currentPreset: string
  currentDeviceType: DeviceType
}

/**
 * Mobile-optimized filter sheet for leaderboard
 * Saves vertical space by collapsing filters into a single button
 */
export function MobileFilterSheet({ currentPreset, currentDeviceType }: MobileFilterSheetProps) {
  const t = useTranslations('leaderboard')
  const [open, setOpen] = useState(false)

  const presets = getValidPresets()
  const deviceTypes = getValidDeviceTypes()

  // Current selection display
  const currentPresetDisplay = denormalizePresetName(currentPreset)
  const currentDeviceDisplay = t(`deviceTypes.${currentDeviceType}`)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="lg"
          className="w-full h-auto py-3 px-4 justify-between items-center gap-3 hover:bg-accent/50 transition-all"
        >
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <div className="text-left">
              <div className="text-xs text-muted-foreground font-normal">{t('filterBy')}</div>
              <div className="font-semibold text-sm">
                {currentPresetDisplay} · {currentDeviceDisplay}
              </div>
            </div>
          </div>
          <div className="text-xs text-muted-foreground">
            {t('tapToChange')}
          </div>
        </Button>
      </SheetTrigger>

      <SheetContent side="bottom" className="h-[85vh] overflow-y-auto">
        <SheetHeader className="pb-4">
          <SheetTitle className="text-center">{t('filterOptions')}</SheetTitle>
        </SheetHeader>

        <div className="space-y-6 pb-6">
          {/* Quality Preset Selection */}
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 px-1">
              {t('qualityPreset')}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {presets.map((preset) => {
                const isSelected = preset === currentPreset
                const isReset = preset === 'reset'

                return (
                  <Link
                    key={preset}
                    href={`/leaderboard/${preset}/${currentDeviceType}`}
                    onClick={() => setOpen(false)}
                  >
                    <div
                      className={cn(
                        "relative p-4 rounded-lg border-2 transition-all cursor-pointer active:scale-[0.97]",
                        isSelected
                          ? isReset
                            ? "border-destructive bg-destructive/10 shadow-sm"
                            : "border-primary bg-primary/10 shadow-sm"
                          : "border-border bg-card hover:border-muted-foreground/30 hover:bg-accent/50"
                      )}
                    >
                      {/* Selected Checkmark */}
                      {isSelected && (
                        <div className="absolute top-2 right-2 animate-in fade-in zoom-in duration-200">
                          <Check className={cn(
                            "h-4 w-4",
                            isReset ? "text-destructive" : "text-primary"
                          )} />
                        </div>
                      )}

                      <div className="text-sm font-semibold mb-1">
                        {t(`presets.${preset}`)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {t(`presetDescriptions.${preset}`)}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Device Type Selection */}
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 px-1">
              {t('deviceType')}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {deviceTypes.map((deviceType) => {
                const isSelected = deviceType === currentDeviceType

                return (
                  <Link
                    key={deviceType}
                    href={`/leaderboard/${currentPreset}/${deviceType}`}
                    onClick={() => setOpen(false)}
                  >
                    <div
                      className={cn(
                        "relative p-4 rounded-lg border-2 transition-all cursor-pointer active:scale-[0.97]",
                        isSelected
                          ? "border-primary bg-primary/10 shadow-sm"
                          : "border-border bg-card hover:border-muted-foreground/30 hover:bg-accent/50"
                      )}
                    >
                      {/* Selected Checkmark */}
                      {isSelected && (
                        <div className="absolute top-2 right-2 animate-in fade-in zoom-in duration-200">
                          <Check className="h-4 w-4 text-primary" />
                        </div>
                      )}

                      <div className="text-sm font-semibold">
                        {t(`deviceTypes.${deviceType}`)}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Close Button */}
          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={() => setOpen(false)}
          >
            {t('applyFilters')}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
