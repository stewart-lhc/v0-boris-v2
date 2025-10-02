"use client"
import { useTranslations } from 'next-intl'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Section, SectionContainer, SectionHeader } from "@/components/ui/section"
import { Box, BarChart3, Globe, Monitor, Download, Eye } from "lucide-react"
import { grid, card } from "@/lib/design-tokens"

const iconMap = [Box, BarChart3, Globe, Monitor, Download, Eye]

export function FeaturesSection() {
  const t = useTranslations('features')
  const items = t.raw('items') as Array<{ title: string; description: string }>

  return (
    <Section id="features">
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
      </SectionContainer>
    </Section>
  )
}
