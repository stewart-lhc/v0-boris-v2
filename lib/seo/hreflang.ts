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

  // Canonical URL points to the CURRENT locale version
  // Since middleware uses localePrefix: 'always', ALL locales have prefix including 'en'
  const path = segment === '' ? '' : segment
  return `${BASE_URL}/${locale}${path}`
}

export function buildHreflangMap(pathname: string): Record<string, string> {
  const segment = normalizePath(pathname)
  const map: Record<string, string> = {}
  const path = segment === '' ? '' : segment

  // Since middleware uses localePrefix: 'always', ALL locales have URL prefix
  // e.g., /en/gpu-test, /zh-CN/gpu-test, /ja/gpu-test
  for (const locale of locales) {
    map[locale] = `${BASE_URL}/${locale}${path}`
  }

  // x-default points to English version (the default/master content)
  map['x-default'] = `${BASE_URL}/${defaultLocale}${path}`

  return map
}

export { BASE_URL }
