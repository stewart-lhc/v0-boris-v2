import { getTranslations } from 'next-intl/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Section, SectionContainer, SectionHeader } from "@/components/ui/section"
import { Box, BarChart3, Globe, Monitor, Download, Eye } from "lucide-react"
import { grid, card } from "@/lib/design-tokens"
import type { Locale } from '@/i18n'

const iconMap = [Box, BarChart3, Globe, Monitor, Download, Eye]

export async function FeaturesSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'features' })
  const items = t.raw('items') as Array<{ title: string; description: string }>

  return (
    <Section id="features" className="content-visibility-auto">
      <SectionContainer>
        <SectionHeader
          title={t('sectionTitle')}
          description={t('sectionDescription')}
        />

        <div className={grid.features}>
          {items.map((item, index) => {
            const Icon = iconMap[index]
            return (
              <Card key={index} className={card.default}>
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">{item.description}</CardDescription>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* External GPU Technology Resources */}
        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            {t('externalResources.description')}
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-xs">
            <a
              href="https://www.nvidia.com/content/geforce-geforce/cuda-zone.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1.5 bg-green-500/10 hover:bg-green-500/20 rounded-md transition-colors text-green-600 hover:text-green-700 border border-green-500/20"
            >
              {t('externalResources.nvidiaCuda')}
            </a>
            <a
              href="https://gpuopen.com/learn/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 rounded-md transition-colors text-red-600 hover:text-red-700 border border-red-500/20"
            >
              {t('externalResources.amdGpuOpen')}
            </a>
            <a
              href="https://www.intel.com/content/www/us/en/developer/articles/technical/intel-graphics-technologies.html"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 rounded-md transition-colors text-blue-600 hover:text-blue-700 border border-blue-500/20"
            >
              {t('externalResources.intelGraphics')}
            </a>
          </div>
        </div>
      </SectionContainer>
    </Section>
  )
}
