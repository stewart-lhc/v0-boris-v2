"use client"

import { useTranslations } from 'next-intl'
import { Link } from "@/navigation"
import { OptimizedLogo } from "@/components/optimized-logo"
import { FooterAdBanner } from "@/components/ads"

export function Footer() {
  const t = useTranslations('footer')
  const common = useTranslations('common')

  return (
    <>
      {/* Footer Ad Banner */}
      <FooterAdBanner />

      <footer className="border-t border-border/40 py-12 content-visibility-auto">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:justify-start gap-8 mb-8">
          <div className="flex flex-col gap-4 md:w-1/3">
            <div className="flex items-center space-x-2">
              <OptimizedLogo size="small" className="h-6 w-6" />
              <span className="font-semibold gradient-text">{common('brand')}</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              {t('tagline')}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 md:w-2/3">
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
                  <Link href="/#features" className="hover:text-foreground transition-colors" title={t('featuresTitle')}>
                    {t('features')}
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="hover:text-foreground transition-colors" title={t('howItWorksTitle')}>
                    {t('howItWorks')}
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" className="hover:text-foreground transition-colors" title={t('faqTitle')}>
                    {t('faq')}
                  </Link>
                </li>
                <li>
                  <a
                    href="https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors flex items-center gap-1"
                    title={t('externalLinkTitles.mdnWebgl')}
                  >
                    <span>{t('externalLinks.webglDocs')}</span>
                    <svg className="w-3 h-3" viewBox="0 0 12 12" fill="currentColor">
                      <path d="M6 1L2 5h3v4h2V5h3L6 1z"/>
                    </svg>
                  </a>
                </li>
                <li>
                  <a
                    href="https://webglfundamentals.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors flex items-center gap-1"
                    title={t('externalLinkTitles.webglFundamentals')}
                  >
                    <span>{t('externalLinks.webglTutorials')}</span>
                    <svg className="w-3 h-3" viewBox="0 0 12 12" fill="currentColor">
                      <path d="M6 1L2 5h3v4h2V5h3L6 1z"/>
                    </svg>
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
                  <a href="https://cznull.github.io/vsbm" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors" title={t('githubTitle')}>
                    {t('github')}
                  </a>
                </li>
                <li>
                  <a
                    href="https://volumeshader-bm.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors flex items-center gap-1"
                    title={t('externalLinkTitles.professionalBenchmark')}
                  >
                    <span>{t('externalLinks.professionalBenchmark')}</span>
                    <svg className="w-3 h-3" viewBox="0 0 12 12" fill="currentColor">
                      <path d="M13 2L3 7v7a1 1 0-1h-1z M13 5l0 11v11a1 1 0 1-1h-1z"/>
                    </svg>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.reddit.com/r/webgl/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors flex items-center gap-1"
                    title={t('externalLinkTitles.webglReddit')}
                  >
                    <span>{t('externalLinks.webglReddit')}</span>
                    <svg className="w-3 h-3" viewBox="0 0 12 12" fill="currentColor">
                      <path d="M6 1L2 5h3v4h2V5h3L6 1z"/>
                    </svg>
                  </a>
                </li>
                <li>
                  <a
                    href="https://discourse.threejs.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors flex items-center gap-1"
                    title={t('externalLinkTitles.threejsForum')}
                  >
                    <span>{t('externalLinks.graphicsForum')}</span>
                    <svg className="w-3 h-3" viewBox="0 0 12 12" fill="currentColor">
                      <path d="M6 1L2 5h3v4h2V5h3L6 1z"/>
                    </svg>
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
    </>
  )
}
