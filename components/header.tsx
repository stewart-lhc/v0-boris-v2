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
      <div className="container mx-auto px-4 relative flex h-16 items-center">
        {/* Left - Logo */}
        <Link href="/" className="flex items-center space-x-2 z-10" title={tCommon('brand')}>
          <OptimizedLogo priority size="medium" className="h-8 w-8" />
          <span className="text-xl font-bold gradient-text">{tCommon('brand')}</span>
        </Link>

        {/* Center - Navigation (absolute positioned for perfect centering) */}
        <nav className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 items-center space-x-6">
          <Link
            href="/#features"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title={t('features')}
          >
            {t('features')}
          </Link>
          <Link
            href="/#how-it-works"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title={t('howItWorks')}
          >
            {t('howItWorks')}
          </Link>
          <Link
            href="/how-to-use"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title={t('howToUse')}
          >
            {t('howToUse')}
          </Link>
          <Link
            href="/glossary"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title={t('glossary')}
          >
            {t('glossary')}
          </Link>
          <Link
            href="/devices"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer relative"
            title={t('devices')}
          >
            {t('devices')}
            <span className="absolute -top-2 -right-4 inline-flex items-center justify-center px-1 py-0.5 rounded-xs text-[8px] font-bold bg-gradient-to-r from-emerald-400 to-green-500 text-black leading-none">
              NEW
            </span>
          </Link>
          <Link
            href="/leaderboard"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer relative"
            title={t('leaderboard')}
          >
            {t('leaderboard')}
            <span className="absolute -top-2 -right-4 inline-flex items-center justify-center px-1 py-0.5 rounded-xs text-[8px] font-bold bg-gradient-to-r from-amber-400 to-yellow-500 text-black leading-none">
              NEW
            </span>
          </Link>
          <Link href="/faq" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer" title={t('faq')}>
            {t('faq')}
          </Link>
          <Link
            href="/blog"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer relative"
            title="Blog"
          >
            Blog
            <span className="absolute -top-2 -right-4 inline-flex items-center justify-center px-1 py-0.5 rounded-xs text-[8px] font-bold bg-gradient-to-r from-purple-400 to-pink-500 text-white leading-none">
              NEW
            </span>
          </Link>
        </nav>

        {/* Right - Language and CTA button */}
        <div className="flex items-center space-x-4 ml-auto">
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
            {/* Regular navigation items */}
            <Link
              href="/#features"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title={t('features')}
            >
              {t('features')}
            </Link>
            <Link
              href="/#how-it-works"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title={t('howItWorks')}
            >
              {t('howItWorks')}
            </Link>
            <Link
              href="/how-to-use"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title={t('howToUse')}
            >
              {t('howToUse')}
            </Link>

            <Link
              href="/glossary"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title={t('glossary')}
            >
              {t('glossary')}
            </Link>

            {/* Devices with NEW badge */}
            <div className="relative py-2">
              <Link
                href="/devices"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
                title={t('devices')}
              >
                {t('devices')}
              </Link>
              <span className="absolute -top-1.5 left-14 inline-flex items-center justify-center px-1 py-0.5 rounded-xs text-[8px] font-bold bg-gradient-to-r from-emerald-400 to-green-500 text-black leading-none">
                NEW
              </span>
            </div>

            {/* Leaderboard with NEW badge */}
            <div className="relative py-2">
              <Link
                href="/leaderboard"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
                title={t('leaderboard')}
              >
                {t('leaderboard')}
              </Link>
              <span className="absolute -top-1.5 -right-3.5 inline-flex items-center justify-center px-1 py-0.5 rounded-xs text-[8px] font-bold bg-gradient-to-r from-amber-400 to-yellow-500 text-black leading-none">
                NEW
              </span>
            </div>

            <Link
              href="/faq"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title={t('faq')}
            >
              {t('faq')}
            </Link>

            {/* Blog with NEW badge */}
            <div className="relative py-2">
              <Link
                href="/blog"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
                title="Blog"
              >
                Blog
              </Link>
              <span className="absolute -top-1.5 left-10 inline-flex items-center justify-center px-1 py-0.5 rounded-xs text-[8px] font-bold bg-gradient-to-r from-purple-400 to-pink-500 text-white leading-none">
                NEW
              </span>
            </div>

            {/* CTA Button */}
            <div className="pt-3 border-t border-border/40">
              <Link
                href="/gpu-test"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 cursor-pointer w-full"
                onClick={() => setMobileMenuOpen(false)}
                title={t('startGpuTest')}
              >
                {t('startGpuTest')}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
