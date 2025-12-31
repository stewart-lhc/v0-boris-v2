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
  'tr': { native: 'Türkçe', english: 'Turkish', flag: '🇹🇷', short: 'TR' },
  'ar': { native: 'العربية', english: 'Arabic', flag: '🇸🇦', short: 'AR' },
  'vi': { native: 'Tiếng Việt', english: 'Vietnamese', flag: '🇻🇳', short: 'VI' },
  'id': { native: 'Bahasa Indonesia', english: 'Indonesian', flag: '🇮🇩', short: 'ID' },
  'th': { native: 'ไทย', english: 'Thai', flag: '🇹🇭', short: 'TH' },
  'hi': { native: 'हिन्दी', english: 'Hindi', flag: '🇮🇳', short: 'HI' },
  'ko': { native: '한국어', english: 'Korean', flag: '🇰🇷', short: 'KO' },
  'nl': { native: 'Nederlands', english: 'Dutch', flag: '🇳🇱', short: 'NL' },
  'sv': { native: 'Svenska', english: 'Swedish', flag: '🇸🇪', short: 'SE' },
}

export function LanguageSwitcher() {
  const activeLocale = useLocale() as Locale
  const pathname = usePathname() || '/'
  const searchParams = useSearchParams()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)

  const pathWithoutLocale = useMemo(() => {
    const segments = pathname.split('/').filter(Boolean)

    // 移除所有连续的语言前缀，处理双前缀情况如 /it/it/gpu-test
    while (segments.length > 0 && locales.includes(segments[0] as Locale)) {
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

    // Use the pathWithoutLocale to ensure correct routing
    // This prevents double locale prefixes like /it/it/
    router.push(pathWithoutLocale, { locale: newLocale })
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
      <DropdownMenuContent align="end" className="w-[320px] max-h-[400px] overflow-y-auto">
        <div className="grid grid-cols-2 gap-1 p-1">
          {locales.map((loc) => {
            const lang = languageNames[loc]
            const isSelected = loc === activeLocale

            return (
              <DropdownMenuItem
                key={loc}
                onClick={() => handleLanguageChange(loc)}
                className={`flex items-center gap-2 px-2 py-1.5 text-sm cursor-pointer rounded ${
                  isSelected ? 'bg-accent' : ''
                }`}
              >
                <span className="text-sm">{lang.flag}</span>
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="font-medium text-xs truncate">{lang.native}</span>
                </div>
                {isSelected && (
                  <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0" />
                )}
              </DropdownMenuItem>
            )
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

