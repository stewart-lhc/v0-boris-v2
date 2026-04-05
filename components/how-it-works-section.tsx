import { getTranslations } from 'next-intl/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Play, BarChart, Eye } from "lucide-react"
import type { Locale } from '@/i18n'

const iconMap = [Play, Eye, BarChart]

export async function HowItWorksSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'howItWorks' })
  const items = t.raw('items') as Array<{ step: string; title: string; description: string }>

  return (
    <section id="how-it-works" className="py-20 md:py-32 bg-muted/20 content-visibility-auto">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl mb-4">{t('sectionTitle')}</h2>
          <p className="text-lg text-muted-foreground text-balance">
            {t('sectionDescription')}
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {items.map((item, index) => {
            const Icon = iconMap[index]
            return (
              <Card key={index} className="border-border/50 bg-card/50 backdrop-blur text-center">
                <CardHeader>
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                    <Icon className="h-8 w-8 text-primary" />
                  </div>
                  <div className="text-sm font-medium text-primary mb-2">{t('stepPrefix')} {item.step}</div>
                  <CardTitle className="text-xl">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">{item.description}</CardDescription>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* External Resources Section */}
        <div className="mt-16 text-center">
          <h3 className="text-xl font-semibold mb-6">{t('externalResources.title')}</h3>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <a
              href="https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-primary hover:text-primary/80"
            >
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
              </svg>
              {t('externalResources.webglDocs')}
            </a>
            <a
              href="https://www.khronos.org/webgl/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-primary hover:text-primary/80"
            >
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
              {t('externalResources.khronosGroup')}
            </a>
            <a
              href="https://volumeshader-bm.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 bg-green-500/10 hover:bg-green-500/20 rounded-lg transition-colors text-green-600 hover:text-green-700 border border-green-500/20 font-medium"
            >
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 13v6a2 2 0 012-2h-2a2 2 0 01-2z"/>
                <path d="m2 13 5.414v-1.172a2 2 0 01-2h2a2 2 0 01-2z"/>
                <path d="m13 13-5.414 1.172a2 2 0 01-2v2a2 2 0 01-2z"/>
              </svg>
              {t('externalResources.sustainedTest')}
            </a>
            <a
              href="https://threejs.org/docs/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-primary hover:text-primary/80"
            >
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
              {t('externalResources.threejsDocs')}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
