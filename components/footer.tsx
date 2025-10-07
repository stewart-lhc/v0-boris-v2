"use client"
import { useTranslations } from 'next-intl'
import { Link } from "@/navigation"
import { OptimizedLogo } from "@/components/optimized-logo"

export function Footer() {
  const t = useTranslations('footer')
  const common = useTranslations('common')

  return (
    <footer className="border-t border-border/40 py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between gap-8 mb-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-center space-x-2">
              <OptimizedLogo size="small" className="h-6 w-6" />
              <span className="font-semibold gradient-text">{common('brand')}</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              {t('tagline')}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold mb-3 text-sm">{t('product')}</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/gpu-test" className="hover:text-foreground transition-colors" title={t('gpuTestTitle')}>
                    {t('gpuTest')}
                  </Link>
                </li>
                <li>
                  <Link href="/how-to-use" className="hover:text-foreground transition-colors" title={t('howToUseTitle')}>
                    {t('howToUse')}
                  </Link>
                </li>
                <li>
                  <Link href="/devices" className="hover:text-foreground transition-colors" title={t('deviceResultsTitle')}>
                    {t('deviceResults')}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-3 text-sm">{t('resources')}</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="/#features" className="hover:text-foreground transition-colors" title={t('featuresTitle')}>
                    {t('features')}
                  </a>
                </li>
                <li>
                  <a href="/#how-it-works" className="hover:text-foreground transition-colors" title={t('howItWorksTitle')}>
                    {t('howItWorks')}
                  </a>
                </li>
                <li>
                  <a href="/#faq" className="hover:text-foreground transition-colors" title={t('faqTitle')}>
                    {t('faq')}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-3 text-sm">{t('quickLinks')}</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/" className="hover:text-foreground transition-colors" title={t('homeTitle')}>
                    {t('home')}
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-foreground transition-colors" title={t('privacyTitle')}>
                    {t('privacy')}
                  </Link>
                </li>
                <li>
                  <a href="https://github.com/stewart-lhc/v0-volume-shader-clone" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors" title={t('githubTitle')}>
                    {t('github')}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-border/40 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm text-muted-foreground">
            {t('copyright')}
          </div>
          <div className="text-sm text-muted-foreground text-center md:text-right">
            {t('tagline2')}
          </div>
        </div>
      </div>
    </footer>
  )
}
