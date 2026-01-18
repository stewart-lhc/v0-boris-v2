import type { Metadata } from "next"
import { getTranslations } from 'next-intl/server'
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'
import { Footer } from "@/components/footer"
import { Card } from "@/components/ui/card"
import { CheckCircle2, Zap, Settings, Download, AlertCircle } from "lucide-react"
import { Link } from "@/navigation"
import { Button } from "@/components/ui/button"
import { ContentAdBanner, ContentAdBannerAlt } from "@/components/ads"

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'howToUse' })

  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const canonical = buildCanonicalUrl(locale as Locale, '/how-to-use')
  const languages = buildHreflangMap('/how-to-use')

  return {
    title: t('pageTitle'),
    description: t('pageDescription'),
    keywords: [
      "volume shader",
      "volume shader tutorial",
      "webgl guide"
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
          alt: "Volume Shader Tutorial",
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

export default async function HowToUsePage({ params: { locale } }: { params: { locale: string } }) {
  const t = await getTranslations({ locale, namespace: 'howToUse' })
  const tCommon = await getTranslations({ locale, namespace: 'common' })

  return (
    <>
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-12">

          {/* Hero Section */}
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              {t('pageTitle')} <span className="gradient-text">{tCommon('brand')}</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              {t('pageDescription')}
            </p>
          </div>

          {/* Quick Start Guide */}
          <section className="mb-20">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8 text-center">{t('quickStart.title')}</h2>
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="p-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <span className="text-2xl font-bold text-primary">1</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{t('quickStart.step1.title')}</h3>
                  <p className="text-muted-foreground">
                    {t('quickStart.step1.description')}
                  </p>
                  <Link href="/gpu-test" className="inline-block mt-4" title={t('linkTitles.goToTest')}>
                    <Button variant="outline" size="sm">{t('quickStart.step1.cta')}</Button>
                  </Link>
                </Card>

                <Card className="p-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <span className="text-2xl font-bold text-primary">2</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{t('quickStart.step2.title')}</h3>
                  <p className="text-muted-foreground">
                    {t('quickStart.step2.description')}
                  </p>
                </Card>

                <Card className="p-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <span className="text-2xl font-bold text-primary">3</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{t('quickStart.step3.title')}</h3>
                  <p className="text-muted-foreground">
                    {t('quickStart.step3.description')}
                  </p>
                </Card>
              </div>
            </div>
          </section>

          {/* Understanding Controls */}
          <section className="mb-20 bg-muted/30 py-16 -mx-4 px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">{t('understandingControls.title')}</h2>

              <div className="space-y-8">
                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <Settings className="w-6 h-6 text-primary mt-1" />
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-3">{t('understandingControls.kernelIterations.title')}</h3>
                      <p className="text-muted-foreground mb-4">
                        {t('understandingControls.kernelIterations.description')}
                      </p>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="p-3 bg-background rounded">
                          <p className="font-semibold text-sm mb-1">{t('understandingControls.kernelIterations.low.title')}</p>
                          <p className="text-xs text-muted-foreground">{t('understandingControls.kernelIterations.low.description')}</p>
                        </div>
                        <div className="p-3 bg-background rounded">
                          <p className="font-semibold text-sm mb-1">{t('understandingControls.kernelIterations.medium.title')}</p>
                          <p className="text-xs text-muted-foreground">{t('understandingControls.kernelIterations.medium.description')}</p>
                        </div>
                        <div className="p-3 bg-background rounded">
                          <p className="font-semibold text-sm mb-1">{t('understandingControls.kernelIterations.high.title')}</p>
                          <p className="text-xs text-muted-foreground">{t('understandingControls.kernelIterations.high.description')}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <Zap className="w-6 h-6 text-primary mt-1" />
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-3">{t('understandingControls.stepSize.title')}</h3>
                      <p className="text-muted-foreground mb-4">
                        {t('understandingControls.stepSize.description')}
                      </p>
                      <ul className="space-y-2">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          <span className="text-sm">{t('understandingControls.stepSize.smaller')}</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          <span className="text-sm">{t('understandingControls.stepSize.larger')}</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <Download className="w-6 h-6 text-primary mt-1" />
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-3">{t('understandingControls.resolutionScale.title')}</h3>
                      <p className="text-muted-foreground mb-4">
                        {t('understandingControls.resolutionScale.description')}
                      </p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left py-2">{t('understandingControls.resolutionScale.table.scale')}</th>
                              <th className="text-left py-2">{t('understandingControls.resolutionScale.table.resolution')}</th>
                              <th className="text-left py-2">{t('understandingControls.resolutionScale.table.useCase')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b">
                              <td className="py-2">{t('understandingControls.resolutionScale.table.row1.scale')}</td>
                              <td className="py-2">{t('understandingControls.resolutionScale.table.row1.resolution')}</td>
                              <td className="py-2">{t('understandingControls.resolutionScale.table.row1.useCase')}</td>
                            </tr>
                            <tr className="border-b">
                              <td className="py-2">{t('understandingControls.resolutionScale.table.row2.scale')}</td>
                              <td className="py-2">{t('understandingControls.resolutionScale.table.row2.resolution')}</td>
                              <td className="py-2">{t('understandingControls.resolutionScale.table.row2.useCase')}</td>
                            </tr>
                            <tr>
                              <td className="py-2">{t('understandingControls.resolutionScale.table.row3.scale')}</td>
                              <td className="py-2">{t('understandingControls.resolutionScale.table.row3.resolution')}</td>
                              <td className="py-2">{t('understandingControls.resolutionScale.table.row3.useCase')}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </section>

          {/* 广告位 1 - Understanding Controls 后 */}
          <ContentAdBanner />

          {/* Performance Optimization */}
          <section className="mb-20">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">{t('optimization.title')}</h2>

              <Card className="p-8 mb-6">
                <h3 className="text-2xl font-semibold mb-6">{t('optimization.subtitle')}</h3>
                <ol className="space-y-4">
                  {[0, 1, 2, 3, 4, 5, 6].map((index) => (
                    <li key={index} className="flex gap-4">
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">{index + 1}</span>
                      <div>
                        <p className="font-semibold">{t(`optimization.steps.${index}.title`)}</p>
                        <p className="text-sm text-muted-foreground">{t(`optimization.steps.${index}.description`)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Card>

              {/* External GPU Driver Resources */}
              <Card className="p-6 bg-gradient-to-br from-blue-500/5 to-transparent">
                <h3 className="text-xl font-semibold mb-4">{t('optimization.gpuDriverResources.title')}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {t('optimization.gpuDriverResources.description')}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <a
                    href="https://www.nvidia.com/drivers/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-green-500/10 hover:bg-green-500/20 rounded-lg transition-colors border border-green-500/20"
                  >
                    <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">N</span>
                    </div>
                    <div>
                      <p className="font-semibold text-green-700">{t('optimization.gpuDriverResources.nvidia')}</p>
                      <p className="text-xs text-green-600">{t('optimization.gpuDriverResources.nvidiaDesc')}</p>
                    </div>
                  </a>
                  <a
                    href="https://www.amd.com/en/support"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors border border-red-500/20"
                  >
                    <div className="w-8 h-8 bg-red-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">A</span>
                    </div>
                    <div>
                      <p className="font-semibold text-red-700">{t('optimization.gpuDriverResources.amd')}</p>
                      <p className="text-xs text-red-600">{t('optimization.gpuDriverResources.amdDesc')}</p>
                    </div>
                  </a>
                  <a
                    href="https://www.intel.com/content/www/us/en/download-center/home.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg transition-colors border border-blue-500/20"
                  >
                    <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">I</span>
                    </div>
                    <div>
                      <p className="font-semibold text-blue-700">{t('optimization.gpuDriverResources.intel')}</p>
                      <p className="text-xs text-blue-600">{t('optimization.gpuDriverResources.intelDesc')}</p>
                    </div>
                  </a>
                </div>
              </Card>

              {/* Mobile Optimization */}
              <Card className="p-6 bg-gradient-to-br from-primary/5 to-transparent">
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-primary" />
                  {t('optimization.mobileTips.title')}
                </h3>
                <ul className="space-y-2">
                  {[0, 1, 2, 3].map((index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                      <span className="text-sm">{t(`optimization.mobileTips.items.${index}`)}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </section>

          {/* Troubleshooting */}
          <section className="mb-20 bg-muted/30 py-16 -mx-4 px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">{t('troubleshooting.title')}</h2>

              <div className="space-y-6">
                {['lowFps', 'webglNotSupported', 'blackScreen', 'noLag'].map((issue) => (
                  <Card key={issue} className="p-6">
                    <h3 className="text-lg font-semibold mb-2">{t(`troubleshooting.${issue}.title`)}</h3>
                    <p className="text-muted-foreground mb-3">
                      {t(`troubleshooting.${issue}.description`)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <strong>{t(`troubleshooting.${issue}.solution`)}</strong>
                    </p>
                  </Card>
                ))}
              </div>

              {/* Browser Compatibility Resources */}
              <Card className="p-6 mt-8 bg-gradient-to-br from-orange-500/5 to-transparent">
                <h3 className="text-xl font-semibold mb-4">{t('troubleshooting.browserCompatibility.title')}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {t('troubleshooting.browserCompatibility.description')}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <a
                    href="https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API#browser_compatibility"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-orange-500/10 hover:bg-orange-500/20 rounded-lg transition-colors border border-orange-500/20"
                  >
                    <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">MDN</span>
                    </div>
                    <div>
                      <p className="font-semibold text-orange-700">{t('troubleshooting.browserCompatibility.webglCompatibility')}</p>
                      <p className="text-xs text-orange-600">{t('troubleshooting.browserCompatibility.webglCompatibilityDesc')}</p>
                    </div>
                  </a>
                  <a
                    href="https://webglreport.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-purple-500/10 hover:bg-purple-500/20 rounded-lg transition-colors border border-purple-500/20"
                  >
                    <div className="w-8 h-8 bg-purple-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">W</span>
                    </div>
                    <div>
                      <p className="font-semibold text-purple-700">{t('troubleshooting.browserCompatibility.webglReport')}</p>
                      <p className="text-xs text-purple-600">{t('troubleshooting.browserCompatibility.webglReportDesc')}</p>
                    </div>
                  </a>
                </div>
              </Card>
            </div>
          </section>

          {/* Understanding Results */}
          <section className="mb-20">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">{t('understandingResults.title')}</h2>

              <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">{t('understandingResults.fps.title')}</h3>
                  <p className="text-muted-foreground mb-4">
                    {t('understandingResults.fps.description')}
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>60+ FPS</span>
                      <span className="text-green-500 font-semibold">{t('understandingResults.fps.excellent')}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>30-60 FPS</span>
                      <span className="text-yellow-500 font-semibold">{t('understandingResults.fps.good')}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>&lt;30 FPS</span>
                      <span className="text-red-500 font-semibold">{t('understandingResults.fps.needsOptimization')}</span>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">{t('understandingResults.frameTime.title')}</h3>
                  <p className="text-muted-foreground mb-4">
                    {t('understandingResults.frameTime.description')}
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>&lt;16.6ms</span>
                      <span className="text-green-500 font-semibold">{t('understandingResults.frameTime.capable60fps')}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>16.6-33ms</span>
                      <span className="text-yellow-500 font-semibold">{t('understandingResults.frameTime.range30to60')}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>&gt;33ms</span>
                      <span className="text-red-500 font-semibold">&lt;30 FPS</span>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">{t('understandingResults.fpsMinMax.title')}</h3>
                  <p className="text-muted-foreground">
                    {t('understandingResults.fpsMinMax.description')}
                  </p>
                </Card>

                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">{t('understandingResults.gpuInfo.title')}</h3>
                  <p className="text-muted-foreground">
                    {t('understandingResults.gpuInfo.description')}
                  </p>
                </Card>
              </div>
            </div>
          </section>

          {/* 广告位 2 - Understanding Results 后 */}
          <ContentAdBannerAlt />

          {/* Export & Share */}
          <section className="mb-20">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">{t('exportShare.title')}</h2>

              <Card className="p-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xl font-semibold mb-4">{t('exportShare.csv.title')}</h3>
                    <p className="text-muted-foreground mb-4">
                      {t('exportShare.csv.description')}
                    </p>
                    <ul className="space-y-2">
                      {[0, 1, 2, 3].map((index) => (
                        <li key={index} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                          <span className="text-sm">{t(`exportShare.csv.items.${index}`)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold mb-4">{t('exportShare.social.title')}</h3>
                    <p className="text-muted-foreground mb-4">
                      {t('exportShare.social.description')}
                    </p>
                    <ul className="space-y-2">
                      {[0, 1, 2].map((index) => (
                        <li key={index} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                          <span className="text-sm">{t(`exportShare.social.items.${index}`)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            </div>
          </section>

          {/* CTA Section */}
          <section className="max-w-4xl mx-auto text-center">
            <Card className="p-12 bg-gradient-to-br from-primary/10 to-transparent">
              <h2 className="text-3xl font-bold mb-4">{t('cta.title')}</h2>
              <p className="text-xl text-muted-foreground mb-8">
                {t('cta.description')}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/gpu-test" title={t('linkTitles.startTest')}>
                  <Button size="lg" className="text-lg px-8">
                    {t('cta.startTest')}
                  </Button>
                </Link>
                <Link href="/#faq" title={t('linkTitles.viewFaq')}>
                  <Button size="lg" variant="outline" className="text-lg px-8">
                    {t('cta.viewFaq')}
                  </Button>
                </Link>
              </div>
            </Card>
          </section>

        </div>
      </main>

      <Footer />
    </>
  )
}
