"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Cpu, Menu, X } from "lucide-react"
import Link from "next/link"
import { OptimizedLogo } from "@/components/optimized-logo"

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center space-x-2" title="Volume Shader">
          <OptimizedLogo size="medium" className="h-8 w-8" />
          <span className="text-xl font-bold gradient-text">Volume Shader</span>
        </Link>

        <nav className="hidden md:flex items-center space-x-6">
          <a
            href="/#features"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Features"
          >
            Features
          </a>
          <a
            href="/#how-it-works"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="How it Works"
          >
            How it Works
          </a>
          <Link
            href="/how-to-use"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="How to Use"
          >
            How to Use
          </Link>
          <Link
            href="/devices"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Devices"
          >
            Devices
          </Link>
          <a href="/#faq" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer" title="FAQ">
            FAQ
          </a>
        </nav>

        <div className="flex items-center space-x-4">
          <Link
            href="/gpu-test"
            className="hidden md:inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 glow-effect cursor-pointer"
            title="Start Volume Shader Test"
          >
            Start GPU Test
          </Link>
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden cursor-pointer"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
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
              title="Features"
            >
              Features
            </a>
            <a
              href="/#how-it-works"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title="How it Works"
            >
              How it Works
            </a>
            <Link
              href="/how-to-use"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title="How to Use"
            >
              How to Use
            </Link>
            <Link
              href="/devices"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title="Devices"
            >
              Devices
            </Link>
            <a 
              href="/#faq" 
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer py-2"
              onClick={() => setMobileMenuOpen(false)}
              title="FAQ"
            >
              FAQ
            </a>
            <Link
              href="/gpu-test"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 cursor-pointer"
              onClick={() => setMobileMenuOpen(false)}
              title="Start Volume Shader Test"
            >
              Start GPU Test
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
