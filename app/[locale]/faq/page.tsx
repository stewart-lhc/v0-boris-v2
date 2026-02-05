import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'
import { Footer } from '@/components/footer'
import { FAQSchema } from '@/components/faq-schema'

type FaqItem = {
  question: string
  answer: string
}

export async function generateMetadata({
  params: { locale }
}: {
  params: { locale: string }
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'faq' })

  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const canonical = buildCanonicalUrl(locale as Locale, '/faq')
  const languages = buildHreflangMap('/faq')

  return {
    title: t('title'),
    description: t('subtitle'),
    openGraph: {
      title: t('title'),
      description: t('subtitle'),
      url: canonical,
      type: 'website',
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 512,
          height: 512,
          alt: t('title'),
          type: 'image/png'
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('subtitle'),
      images: ['/android-chrome-512x512.png']
    },
    alternates: {
      canonical,
      languages
    }
  }
}

export default async function FaqPage({
  params: { locale }
}: {
  params: { locale: string }
}) {
  const t = await getTranslations({ locale, namespace: 'faq' })
  const items = t.raw('items') as FaqItem[]

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-3">{t('title')}</h1>
          <p className="text-lg text-muted-foreground">{t('subtitle')}</p>
        </div>

        <FAQSchema faqs={items} />

        <div className="space-y-6">
          {items.map((faq, index) => (
            <div
              key={`${faq.question}-${index}`}
              className="rounded-xl border border-border/60 bg-card p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold mb-2">{faq.question}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  )
}
