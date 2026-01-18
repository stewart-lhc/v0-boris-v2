import { HeroSection } from "@/components/hero-section"
import { FeaturesSection } from "@/components/features-section"
import { HowItWorksSection } from "@/components/how-it-works-section"
import { CTASection } from "@/components/cta-section"
import { ContentAdBanner } from "@/components/ads"
import dynamic from 'next/dynamic'
import type { Metadata } from "next"
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'

// Lazy load below-the-fold components
const FAQSection = dynamic(() => import('@/components/faq-section').then(mod => mod.FAQSection), {
  ssr: true,
})

const Footer = dynamic(() => import('@/components/footer').then(mod => mod.Footer), {
  ssr: true,
})

type Props = {
  params: { locale: string }
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const canonical = buildCanonicalUrl(locale as Locale, '/')
  const languages = buildHreflangMap('/')

  return {
    alternates: {
      canonical,
      languages,
    },
  }
}

export default async function HomePage({ params }: Props) {
  const locale = params.locale as Locale

  // 并行加载所有 Server Components，显式传递 locale
  const [hero, features, howItWorks, cta] = await Promise.all([
    HeroSection({ locale }),
    FeaturesSection({ locale }),
    HowItWorksSection({ locale }),
    CTASection({ locale }),
  ])

  return (
    <main className="min-h-screen bg-background">
      {hero}
      {features}
      <ContentAdBanner />
      {howItWorks}
      <FAQSection />
      {cta}
      <Footer />
    </main>
  )
}
