"use client"

import { AlertTriangle, Play } from "lucide-react"
import { Section, SectionContainer } from "@/components/ui/section"
import { LinkButton } from "@/components/ui/link-button"
import { spacing, typography, button } from "@/lib/design-tokens"
import { cn } from "@/lib/utils"

const benefits = [
  "WebGL Volume Rendering",
  "Real-time FPS Metrics", 
  "Export & Share Results"
]

export function HeroSection() {
  return (
    <Section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-pattern opacity-20" />

      <SectionContainer className="relative">
        <div className={cn(spacing.content.maxWidthMedium, "text-center")}>
          {/* Warning Badge */}
          <div className={cn(spacing.margin.lg, "inline-flex items-center rounded-full border border-border bg-card px-4 py-2 text-sm")}>
            <AlertTriangle className="mr-2 h-4 w-4 text-yellow-500" />
            <span className={typography.muted}>Warning: May cause freezes on low-performance devices</span>
          </div>

          {/* Main Heading */}
          <h1 className={cn(typography.heading.h1, spacing.margin.md, typography.balance)}>
            <span className="gradient-text">Volume Shader BM</span> - Performance Test with 3D Rendering
          </h1>

          {/* Description */}
          <p className={cn(typography.body.large, typography.muted, typography.balance, spacing.margin.md, spacing.content.maxWidthNarrow)}>
            Run a comprehensive volume shader test to benchmark your graphics card online. Browser-based WebGL test with
            real-time 3D volume shader rendering - no download required.
          </p>

          {/* Benefits Grid */}
          <div className={cn(spacing.margin.lg, spacing.content.maxWidthNarrow)}>
            <div className={cn("grid grid-cols-1 sm:grid-cols-3", spacing.gap.sm, typography.body.small)}>
              {benefits.map((benefit) => (
                <div key={benefit} className={cn("flex items-center justify-center", spacing.gap.xs, typography.muted)}>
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
              title="Start Volume Shader Test"
            >
              Start GPU Test
            </LinkButton>
            <LinkButton 
              href="/how-to-use" 
              variant="outline"
              className={cn(button.size.lg, "bg-transparent")}
              title="Learn How to Use Volume Shader"
            >
              Learn More
            </LinkButton>
          </div>

          {/* Footer Text */}
          <div className={cn(spacing.margin.xl, typography.body.small, typography.muted)}>
            <p>Compatible with WebGL-enabled browsers • No installation required</p>
          </div>
        </div>
      </SectionContainer>
    </Section>
  )
}
