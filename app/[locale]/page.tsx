import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { FeaturesSection } from "@/components/features-section"
import { HowItWorksSection } from "@/components/how-it-works-section"
import { FAQSection } from "@/components/faq-section"
import { CTASection } from "@/components/cta-section"
import { Footer } from "@/components/footer"
import { EzoicMultiAd, EzoicAd } from "@/components/ezoic-ad"
import type { Metadata } from "next"
import { locales, type Locale } from '@/i18n'

type Props = {
  params: { locale: string }
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const canonicalPath = locale === 'en' ? '' : `/${locale}`

  return {
    alternates: {
      canonical: `https://www.volumeshader.dev${canonicalPath}`,
    },
  }
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Multiple ads handled in single call for better performance */}
      <EzoicMultiAd placementIds={[102, 103]} />

      <Header />
      <HeroSection />

      {/* Ad 102 - after hero/title */}
      <EzoicAd placementId={102} />

      <FeaturesSection />
      <HowItWorksSection />
      <FAQSection />
      <CTASection />

      {/* Ad 103 - before footer */}
      <EzoicAd placementId={103} />

      <Footer />
    </main>
  )
}
