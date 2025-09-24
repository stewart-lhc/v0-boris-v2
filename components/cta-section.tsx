"use client"
import { Play, BookOpen, Smartphone } from "lucide-react"
import { Section, SectionContainer, SectionHeader } from "@/components/ui/section"
import { LinkButton } from "@/components/ui/link-button"
import { spacing, button } from "@/lib/design-tokens"
import { cn } from "@/lib/utils"

export function CTASection() {
  return (
    <Section background="muted">
      <SectionContainer>
        <SectionHeader 
          title="Test Your GPU Performance"
          description="Try Volume Shader BM to benchmark your graphics card with WebGL volume rendering."
          maxWidth="medium"
        />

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
            className={button.size.lg}
            icon={<BookOpen className="h-5 w-5" />}
            title="Learn How to Use Volume Shader"
          >
            How to Use
          </LinkButton>

          <LinkButton 
            href="/devices"
            variant="outline"
            className={button.size.lg}
            icon={<Smartphone className="h-5 w-5" />}
            title="View Device Performance Results"
          >
            Device Results
          </LinkButton>
        </div>
      </SectionContainer>
    </Section>
  )
}
