import type { Metadata } from "next"
import { getTranslations } from 'next-intl/server'
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'
import { Footer } from "@/components/footer"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Cpu, Zap, Monitor, Smartphone, Settings, AlertCircle } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'glossary' })

  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const canonical = buildCanonicalUrl(locale as Locale, '/glossary')
  const languages = buildHreflangMap('/glossary')

  return {
    title: t('pageTitle'),
    description: t('pageDescription'),
    keywords: [
      "volume shader terms",
      "GPU benchmarking glossary",
      "WebGL terminology",
      "3D rendering dictionary",
      "computer graphics concepts"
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
          alt: "GPU Performance Glossary",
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
  const tCommon = await getTranslations({ locale, namespace: 'common' })

  // 预加载所有术语数据以避免运行时错误
  const getTermData = (categoryKey: string, termKey: string) => {
    try {
      const term = t(`terms.${categoryKey}.${termKey}.term`)
      const definition = t(`terms.${categoryKey}.${termKey}.definition`)
      const related = t(`terms.${categoryKey}.${termKey}.related`)
      return {
        term,
        definition,
        related: Array.isArray(related) ? related : []
      }
    } catch (error) {
      console.warn(`Missing translation for ${categoryKey}.${termKey} in ${locale}`)
      return {
        term: `[${categoryKey}.${termKey}]`,
        definition: 'Translation not available',
        related: []
      }
    }
  }

  const categoryIcons = {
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
              <Link href={locale === 'en' ? '/gpu-test' : `/${locale}/gpu-test`} title="Start GPU Benchmark Test">
                <Button size="lg" className="text-lg px-8">
                  {t('startBenchmark')}
                </Button>
              </Link>
              <Link href={locale === 'en' ? '/how-to-use' : `/${locale}/how-to-use`} title="Learn How to Use Volume Shader">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  {t('learnMore')}
                </Button>
              </Link>
            </div>
          </div>

          {/* Glossary Categories */}
          <div className="max-w-6xl mx-auto space-y-12">
            {glossaryCategories.map((category, categoryIndex) => (
              <section key={categoryIndex}>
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
                    const termData = getTermData(category.key, termKey);
                    return (
                      <Card key={termIndex} className="p-6 hover:shadow-lg transition-shadow">
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-xl font-semibold mb-2">{termData.term}</h3>
                            <p className="text-muted-foreground leading-relaxed">
                              {termData.definition}
                            </p>
                          </div>

                          {termData.related.length > 0 && (
                            <div className="pt-4 border-t">
                              <p className="text-sm font-medium mb-2 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4" />
                                {t('relatedTerms')}
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {termData.related.map((relatedTerm: string, index: number) => (
                                  <Badge key={index} variant="secondary" className="text-xs">
                                    {relatedTerm}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </section>
            ))}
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
                  <Link href={locale === 'en' ? '/gpu-test' : `/${locale}/gpu-test`} title="Start GPU Test">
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
                  <Link href={locale === 'en' ? '/how-to-use' : `/${locale}/how-to-use`} title="How to Use Guide">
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
                  <Link href={locale === 'en' ? '/devices' : `/${locale}/devices`} title="GPU Performance Results">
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