"use client"

import { Button } from "@/components/ui/button"
import { AlertTriangle, Play } from "lucide-react"
import Link from "next/link"

export function HeroSection() {
  return (
    <section className="relative py-20 md:py-32 overflow-hidden">
      <div className="absolute inset-0 grid-pattern opacity-20" />

      <div className="container mx-auto px-4 relative">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 inline-flex items-center rounded-full border border-border bg-card px-4 py-2 text-sm">
            <AlertTriangle className="mr-2 h-4 w-4 text-yellow-500" />
            <span className="text-muted-foreground">Warning: May cause freezes on low-performance devices</span>
          </div>

          <h1 className="mb-6 text-4xl font-bold tracking-tight text-balance md:text-6xl lg:text-7xl">
            <span className="gradient-text">Volume Shader BM</span> - GPU Performance Test with 3D Rendering
          </h1>

          <p className="mb-6 text-xl text-muted-foreground text-balance max-w-2xl mx-auto leading-relaxed">
            Run a comprehensive volume shader BM test to benchmark your graphics card online. Browser-based WebGL GPU test with
            real-time 3D volume rendering - no download required.
          </p>

          <div className="mb-8 max-w-2xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <span className="text-primary">✓</span>
                <span>100% GPU Rendering</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <span className="text-primary">✓</span>
                <span>Real-time FPS Metrics</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <span className="text-primary">✓</span>
                <span>Export & Share Results</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button asChild size="lg" className="text-lg px-8 py-6 glow-effect">
              <Link href="/gpu-test">
                <Play className="mr-2 h-5 w-5" />
                Start GPU Test
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6 bg-transparent">
              <Link href="/how-to-use">
                Learn More
              </Link>
            </Button>
          </div>

          <div className="mt-12 text-sm text-muted-foreground">
            <p>Compatible with WebGL-enabled browsers • No installation required</p>
          </div>
        </div>
      </div>
    </section>
  )
}
