import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Section, SectionContainer, SectionHeader } from "@/components/ui/section"
import { Box, BarChart3, Globe, Monitor, Download, Eye } from "lucide-react"
import { grid, card } from "@/lib/design-tokens"

const features = [
  {
    icon: Box,
    title: "3D Volume Rendering",
    description: "Real-time 3D volume shader effects that test your graphics card while providing visual feedback.",
  },
  {
    icon: BarChart3,
    title: "Performance Metrics",
    description: "Performance data including FPS, frame times, and utilization metrics during volume shader testing.",
  },
  {
    icon: Globe,
    title: "WebGL Support",
    description: "Compatible with WebGL-enabled browsers and graphics cards that support web-based 3D rendering.",
  },
  {
    icon: Monitor,
    title: "Cross-platform",
    description: "Works on Windows, macOS, and Linux systems with compatible web browsers.",
  },
  {
    icon: Download,
    title: "No Installation",
    description: "Run directly in your browser without downloading or installing any software.",
  },
  {
    icon: Eye,
    title: "Real-time Display",
    description: "See your GPU working in real-time as it renders the 3D volume effects.",
  },
]

export function FeaturesSection() {
  return (
    <Section id="features">
      <SectionContainer>
        <SectionHeader 
          title="Key Features"
          description="Essential features for volume shader performance testing with 3D visualization."
        />

        <div className={grid.features}>
          {features.map((feature, index) => (
            <Card key={index} className={card.default}>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </SectionContainer>
    </Section>
  )
}
