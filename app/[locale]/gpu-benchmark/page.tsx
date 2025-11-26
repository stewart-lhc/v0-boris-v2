import type { Metadata } from "next"
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'
import { GPUBenchmarkHero } from "@/components/gpu-benchmark-hero"
import { WhatIsGPUBenchmarking } from "@/components/gpu-benchmark-what-is"
import { WhyChooseOurTool } from "@/components/gpu-benchmark-why-choose"
import { HowItWorks } from "@/components/gpu-benchmark-how-it-works"
import { SupportedGPUs } from "@/components/gpu-benchmark-supported-gpus"
import { PerformanceMetrics } from "@/components/gpu-benchmark-performance-metrics"
import { BenchmarkingTips } from "@/components/gpu-benchmark-tips"
import { GPUBenchmarkFAQ } from "@/components/gpu-benchmark-faq"
import { GPUBenchmarkCTA } from "@/components/gpu-benchmark-cta"
import { Footer } from "@/components/footer"
import { StructuredData } from "@/components/schema-markup"

type Props = {
  params: { locale: string }
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const canonical = buildCanonicalUrl(locale as Locale, '/gpu-benchmark')
  const languages = buildHreflangMap('/gpu-benchmark')

  return {
    title: "GPU Benchmark Online - Free Graphics Card Test | Volume Shader BM",
    description: "Test your GPU performance with our free online GPU benchmark tool. Compare graphics card performance, measure FPS, and analyze your graphics card's capabilities with our comprehensive graphics card test.",
    keywords: [
      "gpu benchmark",
      "graphics card test",
      "gpu test online",
      "online gpu benchmark",
      "free gpu benchmark",
      "graphics card benchmark",
      "gpu performance test",
      "video card benchmark",
      "gpu benchmark tool",
      "graphics card comparison"
    ],
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title: "GPU Benchmark Online - Free Graphics Card Test",
      description: "Test your GPU performance with our free online benchmark tool. Measure FPS, compare graphics cards, and analyze performance.",
      type: "website",
      url: canonical,
      images: [
        {
          url: "/og-gpu-benchmark.png",
          width: 1200,
          height: 630,
          alt: "GPU Benchmark Online - Free Graphics Card Test"
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: "GPU Benchmark Online - Free Graphics Card Test",
      description: "Test your GPU performance with our free online benchmark tool. Measure FPS and compare graphics cards.",
      images: ["/og-gpu-benchmark.png"]
    }
  }
}

export default function GPUBenchmarkPage({ params }: Props) {
  const { locale } = params

  // SoftwareApplication structured data for GPU benchmark tool
  const softwareApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "GPU Benchmark Online",
    "description": "Free online GPU benchmark tool for testing graphics card performance",
    "url": "https://volumeshader.dev/gpu-benchmark",
    "applicationCategory": "BenchmarkApplication",
    "operatingSystem": "Web Browser",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "featureList": [
      "Real-time GPU performance testing",
      "FPS measurement and analysis",
      "Graphics card comparison",
      "WebGL and WebGPU support",
      "Multiple benchmark presets",
      "Performance metrics export"
    ],
    "screenshot": "https://volumeshader.dev/og-gpu-benchmark.png",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "ratingCount": "1250"
    }
  }

  return (
    <>
      <StructuredData data={softwareApplicationSchema} />
      <main className="min-h-screen bg-background">
        <GPUBenchmarkHero />
        <WhatIsGPUBenchmarking />
        <WhyChooseOurTool />
        <HowItWorks />
        <SupportedGPUs />
        <PerformanceMetrics />
        <BenchmarkingTips />
        <GPUBenchmarkFAQ />
        <GPUBenchmarkCTA />
        <Footer />
      </main>
    </>
  )
}