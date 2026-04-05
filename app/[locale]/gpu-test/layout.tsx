import type { Metadata } from "next"
import { getTranslations } from 'next-intl/server'
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'

type Props = {
  params: { locale: string }
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const t = await getTranslations({ locale, namespace: 'gpuTest' })
  const canonical = buildCanonicalUrl(locale as Locale, '/gpu-test')
  const languages = buildHreflangMap('/gpu-test')

  return {
    title: t('pageTitle'),
    description: t('pageDescription'),

    keywords: [
      "volume shader",
      "volume shader test",
      "webgl benchmark",
      "gpu test",
      "3d rendering",
      "graphics card test"
    ],

    openGraph: {
      type: "website",
      url: canonical,
      title: t('pageTitle'),
      description: t('pageDescription'),
      images: [
        {
          url: "/android-chrome-512x512.png",
          width: 512,
          height: 512,
          alt: "Volume Shader GPU Benchmark Interface",
          type: "image/png",
        }
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: t('pageTitle'),
      description: t('pageDescription'),
      images: ["/android-chrome-512x512.png"],
    },

    alternates: {
      canonical,
      languages,
    },

    robots: {
      index: true,
      follow: true,
    },
  }
}

export default function GPUTestLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}