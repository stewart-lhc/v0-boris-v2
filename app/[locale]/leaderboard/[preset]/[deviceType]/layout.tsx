import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { locales, type Locale } from '@/i18n'
import { notFound } from 'next/navigation'
import {
  getValidPresets,
  getValidDeviceTypes,
  denormalizePresetName,
  isValidLeaderboardRoute,
  type DeviceType
} from '@/lib/utils/device-detection'

type Props = {
  children: React.ReactNode
  params: { locale: string; preset: string; deviceType: string }
}

export async function generateStaticParams() {
  const params: { locale: string; preset: string; deviceType: string }[] = []

  locales.forEach(locale => {
    getValidPresets().forEach(preset => {
      getValidDeviceTypes().forEach(deviceType => {
        params.push({ locale, preset, deviceType })
      })
    })
  })

  return params
}

export async function generateMetadata({
  params: { locale, preset, deviceType }
}: {
  params: { locale: string; preset: string; deviceType: string }
}): Promise<Metadata> {
  // Validate parameters
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  if (!isValidLeaderboardRoute(preset, deviceType)) {
    return {}
  }

  const t = await getTranslations({ locale, namespace: 'leaderboard' })
  const tMeta = t

  const presetDisplay = denormalizePresetName(preset)
  const deviceDisplay = deviceType === 'phone' ? t('devicePhone') : t('devicePC')

  // Build title and description
  const title = `${presetDisplay} (${deviceDisplay})`
  const description = t('metaDescription', {
    preset: presetDisplay,
    device: deviceDisplay
  })

  // Base URL
  const baseUrl = 'https://www.volumeshader.dev'

  // Canonical URL (ALWAYS points to English version as the canonical/master version)
  const canonicalPath = `/leaderboard/${preset}/${deviceType}`
  const canonicalUrl = `${baseUrl}${canonicalPath}`

  // Build alternate language URLs
  const englishPath = `/leaderboard/${preset}/${deviceType}`
  const alternates: Record<string, string> = {
    'x-default': `${baseUrl}${englishPath}`  // x-default points to English version
  }

  locales.forEach(loc => {
    const path = loc === 'en'
      ? englishPath  // English version doesn't have locale prefix
      : `/${loc}${englishPath}`  // Other languages have locale prefix
    alternates[loc] = `${baseUrl}${path}`
  })

  // Current page URL (same as canonical URL for this page)
  const currentUrl = canonicalUrl

  return {
    metadataBase: new URL(baseUrl),

    title: {
      default: title,
      template: `%s | ${tMeta('title')}`
    },

    description,

    keywords: [
      'gpu benchmark leaderboard',
      'gpu rankings',
      'graphics card leaderboard',
      preset.toLowerCase(),
      deviceType,
      'webgl benchmark',
      'gpu performance rankings'
    ],

    authors: [{ name: 'Volume Shader Team' }],
    creator: 'Volume Shader',
    publisher: 'Volume Shader',

    alternates: {
      canonical: canonicalUrl,
      languages: alternates
    },

    openGraph: {
      type: 'website',
      locale: locale.replace('-', '_'),
      url: currentUrl,
      siteName: 'Volume Shader BM',
      title,
      description,
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 512,
          height: 512,
          alt: 'Volume Shader GPU Benchmark Leaderboard',
          type: 'image/png'
        }
      ]
    },

    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/android-chrome-512x512.png'],
      creator: '@volumeshader'
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1
      }
    },

    other: {
      // Additional hreflang hints
      'og:locale:alternate': locales
        .filter(l => l !== locale)
        .map(l => l.replace('-', '_'))
        .join(',')
    }
  }
}

export default function LeaderboardLayout({ children, params }: Props) {
  // Validate route parameters
  if (!isValidLeaderboardRoute(params.preset, params.deviceType)) {
    notFound()
  }

  return <>{children}</>
}
