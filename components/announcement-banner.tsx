"use client"

import { useState, useEffect } from 'react'
import { X, Sparkles } from 'lucide-react'
import { Link } from '@/navigation'
import { useTranslations } from 'next-intl'

const BANNER_STORAGE_KEY = 'leaderboard-announcement-dismissed'

export function AnnouncementBanner() {
  const [isVisible, setIsVisible] = useState(false)
  const t = useTranslations('banner')

  useEffect(() => {
    // Check if banner has been dismissed in this session
    const dismissed = sessionStorage.getItem(BANNER_STORAGE_KEY)
    setIsVisible(!dismissed)
  }, [])

  const handleDismiss = () => {
    sessionStorage.setItem(BANNER_STORAGE_KEY, 'true')
    setIsVisible(false)
  }

  if (!isVisible) return null

  return (
    <div className="relative bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-amber-500/10 border-b border-amber-500/20">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between gap-4 py-3">
          {/* Left icon */}
          <div className="flex-shrink-0 hidden sm:block">
            <Sparkles className="h-5 w-5 text-amber-400" />
          </div>

          {/* Center content */}
          <div className="flex-1 flex items-center justify-center gap-2 text-sm">
            <Sparkles className="h-4 w-4 text-amber-400 sm:hidden flex-shrink-0" />
            <span className="text-foreground/90">
              {t('message')}
            </span>
            <Link
              href="/leaderboard"
              className="font-semibold text-amber-400 hover:text-amber-300 transition-colors underline underline-offset-4 whitespace-nowrap"
            >
              {t('cta')} →
            </Link>
          </div>

          {/* Right close button */}
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 p-1 rounded-md hover:bg-white/10 transition-colors group"
            aria-label={t('dismiss')}
          >
            <X className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
          </button>
        </div>
      </div>
    </div>
  )
}
