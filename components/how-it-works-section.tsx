"use client"
import { useTranslations } from 'next-intl'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Play, BarChart, Eye } from "lucide-react"

const iconMap = [Play, Eye, BarChart]

export function HowItWorksSection() {
  const t = useTranslations('howItWorks')
  const items = t.raw('items') as Array<{ step: string; title: string; description: string }>

  return (
    <section id="how-it-works" className="py-20 md:py-32 bg-muted/20">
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
                  <div className="text-sm font-medium text-primary mb-2">Step {item.step}</div>
                  <CardTitle className="text-xl">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">{item.description}</CardDescription>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
