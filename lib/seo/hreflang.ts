import { defaultLocale, locales, type Locale } from '@/i18n'

const BASE_URL = 'https://www.volumeshader.dev'

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') {
    return ''
  }

  let normalized = pathname.startsWith('/') ? pathname : `/${pathname}`

  if (normalized.endsWith('/') && normalized !== '/') {
    normalized = normalized.slice(0, -1)
  }

  return normalized
}

export function buildCanonicalUrl(locale: Locale, pathname: string): string {
  const segment = normalizePath(pathname)

  // Canonical URL ALWAYS points to English (master/default) version
  // regardless of current locale
  return `${BASE_URL}${segment === '' ? '/' : segment}`
}

export function buildHreflangMap(pathname: string): Record<string, string> {
  const segment = normalizePath(pathname)
  const map: Record<string, string> = {}

  for (const locale of locales) {
    map[locale] = locale === defaultLocale
      ? `${BASE_URL}${segment === '' ? '/' : segment}`
      : `${BASE_URL}/${locale}${segment}`
  }

  map['x-default'] = `${BASE_URL}${segment === '' ? '/' : segment}`

  return map
}

export { BASE_URL }
