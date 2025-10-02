"use client"

import { AlertTriangle, Play } from "lucide-react"
import { Section, SectionContainer } from "@/components/ui/section"
import { LinkButton } from "@/components/ui/link-button"
import { spacing, typography, button } from "@/lib/design-tokens"
import { cn } from "@/lib/utils"
import { useTranslations } from 'next-intl'

export function HeroSection() {
  const t = useTranslations('hero')
  const tCommon = useTranslations('common')

  const benefits = [
    t('benefits.webgl'),
    t('benefits.metrics'),
    t('benefits.export')
  ]

  return (
    <Section className="relative overflow-hidden pt-8">
      <div className="absolute inset-0 grid-pattern opacity-20" />

      <SectionContainer className="relative">
        <div className={cn(spacing.content.maxWidthMedium, "text-center")}>
          {/* Warning Badge */}
          <div className={cn(spacing.margin.lg, "inline-flex items-center rounded-full border border-border bg-card px-4 py-2 text-sm")}>
            <AlertTriangle className="mr-2 h-4 w-4 text-yellow-500" />
            <span className={typography.muted}>{t('warning')}</span>
          </div>

          {/* Main Heading */}
          <h1 className={cn(typography.heading.h1, spacing.margin.md, typography.balance)}>
            <span className="gradient-text">{t('title')}</span> - {t('subtitle')}
          </h1>

          {/* Description */}
          <p className={cn(typography.body.large, typography.muted, typography.balance, spacing.margin.md, spacing.content.maxWidthNarrow)}>
            {t('description')}
          </p>

          {/* Benefits Grid */}
          <div className={cn(spacing.margin.lg, spacing.content.maxWidthNarrow)}>
            <div className={cn("grid grid-cols-1 sm:grid-cols-3", spacing.gap.sm, typography.body.small)}>
              {benefits.map((benefit, index) => (
                <div key={index} className={cn("flex items-center justify-center", spacing.gap.xs, typography.muted)}>
                  <span className="text-primary">✓</span>
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className={cn("flex flex-col sm:flex-row", spacing.gap.sm, "justify-center items-center")}>
            <LinkButton
              href="/gpu-test"
              className={cn(button.size.lg, button.effect.glow)}
              icon={<Play className="h-5 w-5" />}
              title={t('cta.startTestTitle')}
            >
              {t('cta.startTest')}
            </LinkButton>
            <LinkButton
              href="/how-to-use"
              variant="outline"
              className={cn(button.size.lg, "bg-transparent")}
              title={t('cta.learnMoreTitle')}
            >
              {t('cta.learnMore')}
            </LinkButton>
          </div>

          {/* Footer Text */}
          <div className={cn(spacing.margin.xl, typography.body.small, typography.muted)}>
            <p>{t('footer')}</p>
          </div>
        </div>
      </SectionContainer>
    </Section>
  )
}
