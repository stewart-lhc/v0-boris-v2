import type { Metadata } from "next"
import { getTranslations } from 'next-intl/server'
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'
import { Footer } from "@/components/footer"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Cpu, Zap, Monitor, Settings, AlertCircle } from "lucide-react"
import { Link } from "@/navigation"
import { Button } from "@/components/ui/button"
import { ContentAdBanner, ContentAdBannerAlt } from "@/components/ads"

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const t = await getTranslations({ locale, namespace: 'glossary' })
  const canonical = buildCanonicalUrl(locale as Locale, '/glossary')
  const languages = buildHreflangMap('/glossary')

  return {
    title: t('pageTitle'),
    description: t('pageDescription'),
    keywords: [
      t('keywords.volumeShaderTerms'),
      t('keywords.gpuBenchmarkingGlossary'),
      t('keywords.webglTerminology'),
      t('keywords.renderingDictionary'),
      t('keywords.graphicsConcepts')
    ],
    openGraph: {
      title: t('pageTitle'),
      description: t('pageDescription'),
      url: canonical,
      type: "website",
      images: [
        {
          url: "/android-chrome-512x512.png",
          width: 512,
          height: 512,
          alt: t('pageTitle'),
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
    }
  }
}

export default async function GlossaryPage({ params: { locale } }: { params: { locale: string } }) {
  const t = await getTranslations({ locale, namespace: 'glossary' })

  const categoryIcons: Record<string, React.ReactNode> = {
    coreconcepts: <BookOpen className="w-5 h-5" />,
    performancemetrics: <Zap className="w-5 h-5" />,
    technicalterms: <Settings className="w-5 h-5" />,
    hardwareconcepts: <Cpu className="w-5 h-5" />,
    devicetypes: <Monitor className="w-5 h-5" />
  }

  const glossaryCategories = [
    {
      key: 'coreconcepts',
      terms: ['volumeShaderBM', 'volumeRayMarching', 'mandelbulbFractal']
    },
    {
      key: 'performancemetrics',
      terms: ['fps', 'frameTime', 'gpuUtilization', 'stabilityScore']
    },
    {
      key: 'technicalterms',
      terms: ['webgl', 'fragmentShader', 'kernelIterations', 'stepSize', 'resolutionScale']
    },
    {
      key: 'hardwareconcepts',
      terms: ['gpu', 'vram', 'shaderCores', 'thermalThrottling']
    },
    {
      key: 'devicetypes',
      terms: ['desktopGpu', 'mobileGpu', 'integratedGraphics']
    }
  ]

  return (
    <>
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-12">

          {/* Hero Section */}
          <div className="max-w-4xl mx-auto text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-6">
              <BookOpen className="w-12 h-12 text-primary" />
              <h1 className="text-4xl md:text-5xl font-bold">
                <span className="gradient-text">{t('pageTitle')}</span>
              </h1>
            </div>
            <p className="text-xl text-muted-foreground mb-8">
              {t('pageDescription')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/gpu-test" title={t('startBenchmark')}>
                <Button size="lg" className="text-lg px-8">
                  {t('startBenchmark')}
                </Button>
              </Link>
              <Link href="/how-to-use" title={t('learnMore')}>
                <Button size="lg" variant="outline" className="text-lg px-8">
                  {t('learnMore')}
                </Button>
              </Link>
            </div>
          </div>

          {/* Glossary Categories */}
          <div className="max-w-6xl mx-auto space-y-12">
            {glossaryCategories.map((category, categoryIndex) => {
              return (
                <div key={categoryIndex}>
                <section>
                  <div className="flex items-center gap-3 mb-8">
                    <div className="p-3 bg-primary/10 rounded-lg text-primary">
                      {categoryIcons[category.key]}
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold">{t(`categories.${category.key}.title`)}</h2>
                      <p className="text-muted-foreground">
                        {t(`categories.${category.key}.description`)}
                      </p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {category.terms.map((termKey, termIndex) => {
                      const rawRelated = t.raw(`terms.${category.key}.${termKey}.related`)
                      // Handle both string (comma-separated) and array formats
                      const relatedTerms = Array.isArray(rawRelated)
                        ? rawRelated
                        : typeof rawRelated === 'string'
                          ? rawRelated.split(',').map((s) => s.trim()).filter(Boolean)
                          : []
                      return (
                        <Card key={termIndex} className="p-6 hover:shadow-lg transition-shadow">
                          <div className="space-y-4">
                            <div>
                              <h3 className="text-xl font-semibold mb-2">
                                {t(`terms.${category.key}.${termKey}.term`)}
                              </h3>
                              <p className="text-muted-foreground leading-relaxed">
                                {t(`terms.${category.key}.${termKey}.definition`)}
                              </p>
                            </div>

                            {relatedTerms && relatedTerms.length > 0 && (
                              <div className="pt-4 border-t">
                                <p className="text-sm font-medium mb-2 flex items-center gap-2">
                                  <AlertCircle className="w-4 h-4" />
                                  {t('relatedTerms')}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  {relatedTerms.map((relatedTerm: string, index: number) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                      {relatedTerm}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </Card>
                      )
                    })}
                  </div>
                </section>

                {/* Ad placement 1 - after Performance Metrics */}
                {categoryIndex === 1 && <ContentAdBanner />}

                {/* Ad placement 2 - after Hardware Concepts */}
                {categoryIndex === 3 && <ContentAdBannerAlt />}
                </div>
              )
            })}
          </div>

          {/* Additional Resources */}
          <section className="max-w-4xl mx-auto mt-20">
            <div className="bg-gradient-to-br from-primary/10 to-transparent rounded-lg p-8">
              <h2 className="text-3xl font-bold mb-6 text-center">{t('additionalResources.title')}</h2>

              <div className="grid md:grid-cols-3 gap-6">
                <Card className="p-6 text-center">
                  <Monitor className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">{t('additionalResources.gpuTest.title')}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {t('additionalResources.gpuTest.description')}
                  </p>
                  <Link href="/gpu-test" title={t('additionalResources.gpuTest.title')}>
                    <Button variant="outline" size="sm">
                      {t('additionalResources.gpuTest.cta')}
                    </Button>
                  </Link>
                </Card>

                <Card className="p-6 text-center">
                  <BookOpen className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">{t('additionalResources.howToUse.title')}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {t('additionalResources.howToUse.description')}
                  </p>
                  <Link href="/how-to-use" title={t('additionalResources.howToUse.title')}>
                    <Button variant="outline" size="sm">
                      {t('additionalResources.howToUse.cta')}
                    </Button>
                  </Link>
                </Card>

                <Card className="p-6 text-center">
                  <Cpu className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">{t('additionalResources.devices.title')}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {t('additionalResources.devices.description')}
                  </p>
                  <Link href="/devices" title={t('additionalResources.devices.title')}>
                    <Button variant="outline" size="sm">
                      {t('additionalResources.devices.cta')}
                    </Button>
                  </Link>
                </Card>
              </div>
            </div>
          </section>

        </div>
      </main>

      <Footer />
    </>
  )
}
