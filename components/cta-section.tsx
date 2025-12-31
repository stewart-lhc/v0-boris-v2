import { getTranslations } from 'next-intl/server'
import { Play, BookOpen, Smartphone } from "lucide-react"
import { Section, SectionContainer, SectionHeader } from "@/components/ui/section"
import { LinkButton } from "@/components/ui/link-button"
import { spacing, button } from "@/lib/design-tokens"
import { cn } from "@/lib/utils"
import type { Locale } from '@/i18n'

export async function CTASection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'cta' })

  return (
    <Section background="muted" className="content-visibility-auto">
      <SectionContainer>
        <SectionHeader
          title={t('sectionTitle')}
          description={t('sectionDescription')}
          maxWidth="medium"
        />

        <div className={cn("flex flex-col sm:flex-row", spacing.gap.sm, "justify-center items-center")}>
          <LinkButton
            href="/gpu-test"
            className={cn(button.size.lg, button.effect.glow)}
            icon={<Play className="h-5 w-5" />}
            title={t('startTestTitle')}
          >
            {t('startTest')}
          </LinkButton>

          <LinkButton
            href="/how-to-use"
            variant="outline"
            className={button.size.lg}
            icon={<BookOpen className="h-5 w-5" />}
            title={t('howToUseTitle')}
          >
            {t('howToUse')}
          </LinkButton>

          <LinkButton
            href="/devices"
            variant="outline"
            className={button.size.lg}
            icon={<Smartphone className="h-5 w-5" />}
            title={t('deviceResultsTitle')}
          >
            {t('deviceResults')}
          </LinkButton>
        </div>
      </SectionContainer>
    </Section>
  )
}
