"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Cpu, Menu, X } from "lucide-react"
import { Link } from "@/navigation"
import { OptimizedLogo } from "@/components/optimized-logo"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useTranslations } from 'next-intl'

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const t = useTranslations('navigation')
  const tCommon = useTranslations('common')

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center space-x-2" title={tCommon('brand')}>
          <OptimizedLogo priority size="medium" className="h-8 w-8" />
          <span className="text-xl font-bold gradient-text">{tCommon('brand')}</span>
        </Link>

        <nav className="hidden md:flex items-center space-x-6">
          <a
            href="/#features"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title={t('features')}
          >
            {t('features')}
          </a>
          <a
            href="/#how-it-works"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title={t('howItWorks')}
          >
            {t('howItWorks')}
          </a>
          <Link
            href="/how-to-use"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title={t('howToUse')}
          >
            {t('howToUse')}
          </Link>
          <Link
            href="/devices"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title={t('devices')}
          >
            {t('devices')}
          </Link>
          <a href="/#faq" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer" title={t('faq')}>
            {t('faq')}
          </a>
        </nav>

        <div className="flex items-center space-x-4">
          <LanguageSwitcher />
          <Link
            href="/gpu-test"
            className="hidden md:inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 glow-effect cursor-pointer"
            title={t('startGpuTest')}
          >
            {t('startGpuTest')}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden cursor-pointer"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? tCommon('closeMenu') : tCommon('openMenu')}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border/40 bg-background/95 backdrop-blur">
          <nav className="container mx-auto px-4 py-4 flex flex-col space-y-3">
            <a
              href="/#features"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title={t('features')}
            >
              {t('features')}
            </a>
            <a
              href="/#how-it-works"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title={t('howItWorks')}
            >
              {t('howItWorks')}
            </a>
            <Link
              href="/how-to-use"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title={t('howToUse')}
            >
              {t('howToUse')}
            </Link>
            <Link
              href="/devices"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title={t('devices')}
            >
              {t('devices')}
            </Link>
            <a
              href="/#faq"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title={t('faq')}
            >
              {t('faq')}
            </a>
            <Link
              href="/gpu-test"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 cursor-pointer"
              onClick={() => setMobileMenuOpen(false)}
              title={t('startGpuTest')}
            >
              {t('startGpuTest')}
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
