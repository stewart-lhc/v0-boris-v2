"use client"

import { useMemo, useState } from "react"
import { useLocale } from 'next-intl'
import { usePathname, useRouter } from '@/navigation'
import { useSearchParams } from 'next/navigation'
import { ChevronDown, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { locales, type Locale } from '@/i18n'

// 语言显示名称映射
const languageNames: Record<Locale, { native: string; english: string; flag: string; short: string }> = {
  'en': { native: 'English', english: 'English', flag: '🇺🇸', short: 'EN' },
  'zh-CN': { native: '简体中文', english: 'Chinese (Simplified)', flag: '🇨🇳', short: 'CN' },
  'ja': { native: '日本語', english: 'Japanese', flag: '🇯🇵', short: 'JP' },
  'es': { native: 'Español', english: 'Spanish', flag: '🇪🇸', short: 'ES' },
  'it': { native: 'Italiano', english: 'Italian', flag: '🇮🇹', short: 'IT' },
  'de': { native: 'Deutsch', english: 'German', flag: '🇩🇪', short: 'DE' },
  'fr': { native: 'Français', english: 'French', flag: '🇫🇷', short: 'FR' },
  'pt': { native: 'Português', english: 'Portuguese', flag: '🇧🇷', short: 'PT' },
  'pl': { native: 'Polski', english: 'Polish', flag: '🇵🇱', short: 'PL' },
  'ru': { native: 'Русский', english: 'Russian', flag: '🇷🇺', short: 'RU' },
  'hi': { native: 'हिन्दी', english: 'Hindi', flag: '🇮🇳', short: 'HI' },
}

export function LanguageSwitcher() {
  const activeLocale = useLocale() as Locale
  const pathname = usePathname() || '/'
  const searchParams = useSearchParams()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)

  const pathWithoutLocale = useMemo(() => {
    const segments = pathname.split('/').filter(Boolean)
    if (segments.length > 0 && locales.includes(segments[0] as Locale)) {
      segments.shift()
    }
    const path = segments.join('/')
    return path ? `/${path}` : '/'
  }, [pathname])

  const handleLanguageChange = (newLocale: Locale) => {
    if (newLocale === activeLocale) {
      setIsOpen(false)
      return
    }

    const basePath = pathWithoutLocale
    const query = searchParams?.toString()
    const target = query ? `${basePath}?${query}` : basePath

    // Always use explicit locale prefix to avoid routing issues
    // This ensures English uses /en/ instead of /
    const localePath = newLocale === 'en' ? '/en' : `/${newLocale}`
    const fullPath = `${localePath}${basePath === '/' ? '' : basePath}`

    const yearInSeconds = 60 * 60 * 24 * 365
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=${yearInSeconds}; sameSite=Lax`

    router.push(fullPath, { locale: newLocale })
    setIsOpen(false)
  }

  const currentLanguage = languageNames[activeLocale] ?? languageNames.en

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs font-medium gap-1 hover:bg-accent"
        >
          <Globe className="h-3 w-3" />
          <span className="hidden sm:inline">{currentLanguage.flag}</span>
          <span className="hidden md:inline">{currentLanguage.short}</span>
          <ChevronDown className="h-3 w-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {locales.map((loc) => {
          const lang = languageNames[loc]
          const isSelected = loc === activeLocale

          return (
            <DropdownMenuItem
              key={loc}
              onClick={() => handleLanguageChange(loc)}
              className={`flex items-center gap-3 px-3 py-2 text-sm cursor-pointer ${
                isSelected ? 'bg-accent' : ''
              }`}
            >
              <span className="text-base">{lang.flag}</span>
              <div className="flex flex-col flex-1">
                <span className="font-medium">{lang.native}</span>
                <span className="text-xs text-muted-foreground">{lang.english}</span>
              </div>
              {isSelected && (
                <div className="w-2 h-2 bg-primary rounded-full" />
              )}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

