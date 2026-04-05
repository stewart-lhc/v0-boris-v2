import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'

type Props = {
  children: React.ReactNode
  params: { locale: string }
}

export async function generateMetadata({
  params: { locale }
}: {
  params: { locale: string }
}): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const t = await getTranslations({ locale, namespace: 'leaderboard' })
  const tMeta = await getTranslations({ locale, namespace: 'meta' })

  const title = t('title')
  const description = t('description')

  const canonical = buildCanonicalUrl(locale as Locale, '/leaderboard-gpus')
  const languages = buildHreflangMap('/leaderboard-gpus')

  return {
    title: {
      default: title,
      template: `%s | ${tMeta('title')}`
    },
    description,
    keywords: [
      'gpu benchmark leaderboard',
      'gpu rankings',
      'graphics card leaderboard',
      'webgl benchmark',
      'gpu performance rankings',
      'hardware comparison'
    ],
    authors: [{ name: 'Volume Shader Team' }],
    creator: 'Volume Shader',
    publisher: 'Volume Shader',
    alternates: {
      canonical,
      languages
    },
    openGraph: {
      type: 'website',
      locale: locale.replace('-', '_'),
      url: canonical,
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
    }
  }
}

export default function LeaderboardGpusLayout({ children }: Props) {
  return <>{children}</>
}