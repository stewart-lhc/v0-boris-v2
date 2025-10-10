import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { FeaturesSection } from "@/components/features-section"
import { HowItWorksSection } from "@/components/how-it-works-section"
import { CTASection } from "@/components/cta-section"
import { GoogleAd } from "@/components/google-adsense"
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

export default function HomePage({ params }: Props) {
  const { locale } = params

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <HeroSection />

      <FeaturesSection />
      <HowItWorksSection />
      <FAQSection />
      <CTASection />

      <Footer />
    </main>
  )
}
