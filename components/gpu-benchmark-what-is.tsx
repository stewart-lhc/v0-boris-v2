import { Card } from "@/components/ui/card"
import { Info, TrendingUp, Cpu, Zap } from "lucide-react"

export function WhatIsGPUBenchmarking() {
  return (
    <section className="py-16 lg:py-24 bg-background" id="what-is-gpu-benchmarking">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              What is GPU Benchmarking?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Understanding how graphics card performance testing works and why it matters for your system
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            <div className="space-y-6">
              <div className="prose prose-lg max-w-none text-muted-foreground">
                <p>
                  GPU benchmarking is the process of evaluating your graphics card's performance capabilities
                  through standardized tests and measurements. Our <strong>online GPU benchmark tool</strong>
                  uses advanced WebGL and WebGPU technologies to stress-test your graphics card and measure
                  its real-world performance in rendering complex 3D graphics.
                </p>

                <p>
                  Unlike traditional <strong>graphics card test</strong> software that requires installation,
                  our <strong>GPU benchmark online</strong> solution runs directly in your web browser,
                  providing instant results without any downloads or system modifications.
                </p>

                <p>
                  The benchmark process involves rendering mathematically complex 3D scenes using ray marching
                  algorithms, which heavily utilize your GPU's parallel processing capabilities. This provides
                  an accurate measurement of your <strong>graphics card performance</strong> under computational
                  stress similar to modern gaming and professional applications.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <Card className="p-6 bg-card/50">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                    <Cpu className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">GPU Processing Power</h3>
                    <p className="text-sm text-muted-foreground">
                      Measures floating-point operations per second (FLOPS) and parallel processing
                      capabilities that determine gaming performance and rendering speed.
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-card/50">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                    <Zap className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Memory Bandwidth</h3>
                    <p className="text-sm text-muted-foreground">
                      Evaluates VRAM speed and capacity, crucial for high-resolution gaming,
                      video editing, and 3D rendering applications.
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-card/50">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Thermal Performance</h3>
                    <p className="text-sm text-muted-foreground">
                      Monitors temperature stability and thermal throttling under sustained
                      load, indicating cooling system effectiveness.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Technical Details */}
          <div className="bg-muted/30 rounded-lg p-8 mb-12">
            <h3 className="text-2xl font-semibold mb-6 flex items-center gap-2">
              <Info className="h-6 w-6 text-primary" />
              How Our GPU Benchmark Works
            </h3>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-lg font-semibold mb-3">Ray Marching Algorithm</h4>
                <p className="text-muted-foreground mb-4">
                  Our <strong>GPU test online</strong> uses advanced ray marching to render
                  complex 3D fractals. This algorithm requires massive parallel computation,
                  making it an excellent <strong>graphics card benchmark</strong> that stresses
                  both compute units and memory subsystems.
                </p>

                <h4 className="text-lg font-semibold mb-3">Performance Measurement</h4>
                <p className="text-muted-foreground">
                  We measure multiple metrics including average FPS, frame time consistency,
                  minimum/maximum frame rates, and performance stability. This comprehensive
                  approach provides a complete picture of your <strong>GPU performance</strong>.
                </p>
              </div>

              <div>
                <h4 className="text-lg font-semibold mb-3">Scalable Testing</h4>
                <p className="text-muted-foreground mb-4">
                  Our <strong>online GPU benchmark</strong> offers multiple presets from Ultra-Low
                  to Very-High settings, allowing testing across different performance tiers.
                  This scalability makes it suitable for everything from integrated graphics
                  to high-end gaming GPUs.
                </p>

                <h4 className="text-lg font-semibold mb-3">Cross-Platform Compatibility</h4>
                <p className="text-muted-foreground">
                  The benchmark runs in any modern web browser on Windows, macOS, and Linux,
                  supporting both WebGL and WebGPU APIs. This ensures accurate testing across
                  different platforms and graphics drivers.
                </p>
              </div>
            </div>
          </div>

          {/* Key Benefits */}
          <div className="text-center">
            <h3 className="text-2xl font-semibold mb-8">Why GPU Benchmarking Matters</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="p-6 text-center">
                <h4 className="text-lg font-semibold mb-3">Gaming Performance</h4>
                <p className="text-sm text-muted-foreground">
                  Determine if your graphics card can handle the latest games at your
                  preferred resolution and quality settings.
                </p>
              </Card>

              <Card className="p-6 text-center">
                <h4 className="text-lg font-semibold mb-3">System Optimization</h4>
                <p className="text-sm text-muted-foreground">
                  Identify bottlenecks and optimize your system configuration for
                  maximum graphics performance.
                </p>
              </Card>

              <Card className="p-6 text-center">
                <h4 className="text-lg font-semibold mb-3">Upgrade Planning</h4>
                <p className="text-sm text-muted-foreground">
                  Compare your current GPU performance against newer models to
                  make informed upgrade decisions.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}