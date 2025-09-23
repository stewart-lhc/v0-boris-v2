import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Box, BarChart3, Globe, Monitor, Download, Eye } from "lucide-react"

const features = [
  {
    icon: Box,
    title: "3D Volume Rendering",
    description: "Real-time 3D volume shader effects that stress test your GPU while providing visual feedback.",
  },
  {
    icon: BarChart3,
    title: "Performance Metrics",
    description: "Basic performance data including FPS, frame times, and GPU utilization during testing.",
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
    <section id="features" className="py-20 md:py-32">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl mb-4">Key Features</h2>
          <p className="text-lg text-muted-foreground text-balance">
            Essential features for GPU performance testing with 3D visualization.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Card key={index} className="border-border/50 bg-card/50 backdrop-blur">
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
      </div>
    </section>
  )
}
