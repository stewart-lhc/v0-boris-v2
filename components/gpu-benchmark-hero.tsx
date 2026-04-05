import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowRight, Zap, BarChart3, Monitor } from "lucide-react"
import { Link } from "@/navigation"

export function GPUBenchmarkHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-background py-20 lg:py-32">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-6xl text-center">
          {/* Main Heading */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight bg-gradient-to-br from-white to-gray-300 bg-clip-text text-transparent mb-6">
            GPU Benchmark Online
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Test your graphics card performance with our free online GPU benchmark tool.
            Measure FPS, compare results, and analyze your GPU's capabilities in real-time.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/gpu-test" className="inline-flex items-center justify-center">
              <Button size="lg" className="text-lg px-8 py-6">
                <Zap className="mr-2 h-5 w-5" />
                Start GPU Benchmark
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="#how-it-works" className="inline-flex items-center justify-center">
              <Button variant="outline" size="lg" className="text-lg px-8 py-6">
                <BarChart3 className="mr-2 h-5 w-5" />
                Learn More
              </Button>
            </Link>
          </div>

          {/* Key Features Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card className="p-6 bg-card/50 backdrop-blur">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/20 rounded-lg mb-4 mx-auto">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Real-Time Testing</h3>
              <p className="text-sm text-muted-foreground">
                Instant GPU performance measurement with WebGL and WebGPU support
              </p>
            </Card>

            <Card className="p-6 bg-card/50 backdrop-blur">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/20 rounded-lg mb-4 mx-auto">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Detailed Metrics</h3>
              <p className="text-sm text-muted-foreground">
                FPS, frame time, min/max performance, and stability analysis
              </p>
            </Card>

            <Card className="p-6 bg-card/50 backdrop-blur">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/20 rounded-lg mb-4 mx-auto">
                <Monitor className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Universal Support</h3>
              <p className="text-sm text-muted-foreground">
                Works with AMD, NVIDIA, and Intel graphics cards across all devices
              </p>
            </Card>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>100% Free & Online</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>No Software Download</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Privacy-Focused</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span>Cross-Platform</span>
            </div>
          </div>
        </div>
      </div>

      {/* Background Elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl opacity-30"></div>
        <div className="absolute right-0 bottom-0 translate-x-1/4 translate-y-1/4 w-[600px] h-[600px] bg-gradient-to-tl from-primary/10 to-transparent rounded-full blur-3xl opacity-20"></div>
      </div>
    </section>
  )
}