import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card } from "@/components/ui/card"
import { CheckCircle2, Zap, Settings, Download, AlertCircle } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { EzoicMultiAd, EzoicAd } from "@/components/ezoic-ad"

export const metadata: Metadata = {
  title: "How to Use Volume Shader - Complete Guide",
  description: "Learn how to use Volume Shader for testing. Step-by-step tutorial on benchmarking graphics card, optimizing performance & understanding results.",
  keywords: [
    "volume shader",
    "volume shader tutorial",
    "webgl guide"
  ],
  openGraph: {
    title: "How to Use Volume Shader - Complete Guide",
    description: "Complete guide to Volume Shader. Learn optimization tips and troubleshooting.",
    url: "/how-to-use",
  },
  alternates: {
    canonical: "https://www.volumeshader.dev/how-to-use",
  }
}

export default function HowToUsePage() {
  return (
    <>
      {/* Multiple ads handled in single call for better performance */}
      <EzoicMultiAd placementIds={[102, 103]} />

      <Header />
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-12">

          {/* Hero Section */}
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              How to Use <span className="gradient-text">Volume Shader BM</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Complete guide to GPU benchmarking with WebGL volume rendering.
              Learn how to test your graphics card performance and optimize settings.
            </p>
          </div>

          {/* Ad 102 - after title */}
          <EzoicAd placementId={102} />

          {/* Quick Start Guide */}
          <section className="mb-20">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8 text-center">Quick Start Guide</h2>
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="p-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <span className="text-2xl font-bold text-primary">1</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Access the Benchmark</h3>
                  <p className="text-muted-foreground">
                    Navigate to the GPU test page. No installation required - runs directly in your browser with WebGL support.
                  </p>
                  <Link href="/gpu-test" className="inline-block mt-4" title="Go to Volume Shader Test">
                    <Button variant="outline" size="sm">Go to Test →</Button>
                  </Link>
                </Card>

                <Card className="p-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <span className="text-2xl font-bold text-primary">2</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Choose Your Preset</h3>
                  <p className="text-muted-foreground">
                    Select from Ultra Low to Very High based on your GPU. Start with Ultra Low for modest hardware, High for enthusiast cards.
                  </p>
                </Card>

                <Card className="p-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <span className="text-2xl font-bold text-primary">3</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Run & Analyze</h3>
                  <p className="text-muted-foreground">
                    Click Start Benchmark and watch FPS metrics. Let it run 30-60 seconds for stable readings. Export results to CSV.
                  </p>
                </Card>
              </div>
            </div>
          </section>

          {/* Understanding Controls */}
          <section className="mb-20 bg-muted/30 py-16 -mx-4 px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">Understanding the Controls</h2>
              
              <div className="space-y-8">
                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <Settings className="w-6 h-6 text-primary mt-1" />
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-3">Kernel Iterations (1-15)</h3>
                      <p className="text-muted-foreground mb-4">
                        Controls the fractal detail level in the Mandelbulb rendering. Higher values create more intricate details but significantly impact performance.
                      </p>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="p-3 bg-background rounded">
                          <p className="font-semibold text-sm mb-1">Low (2-4)</p>
                          <p className="text-xs text-muted-foreground">Smooth approximation, best FPS</p>
                        </div>
                        <div className="p-3 bg-background rounded">
                          <p className="font-semibold text-sm mb-1">Medium (5-7)</p>
                          <p className="text-xs text-muted-foreground">Balanced detail and performance</p>
                        </div>
                        <div className="p-3 bg-background rounded">
                          <p className="font-semibold text-sm mb-1">High (10-15)</p>
                          <p className="text-xs text-muted-foreground">Maximum detail, GPU stress test</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <Zap className="w-6 h-6 text-primary mt-1" />
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-3">Step Size (0.0005 - 0.01)</h3>
                      <p className="text-muted-foreground mb-4">
                        Ray marching sampling stride. Controls the distance between each sample point along the ray.
                      </p>
                      <ul className="space-y-2">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          <span className="text-sm"><strong>Smaller (0.0005):</strong> More accurate intersections, slower rendering</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          <span className="text-sm"><strong>Larger (0.01):</strong> Faster performance, possible artifacts</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-start gap-4">
                    <Download className="w-6 h-6 text-primary mt-1" />
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-3">Resolution Scale (0.25x - 2.0x)</h3>
                      <p className="text-muted-foreground mb-4">
                        Rendering resolution multiplier. Base resolution is 1024×1024 pixels.
                      </p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left py-2">Scale</th>
                              <th className="text-left py-2">Resolution</th>
                              <th className="text-left py-2">Use Case</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b">
                              <td className="py-2">0.25x</td>
                              <td className="py-2">256×256</td>
                              <td className="py-2">Mobile GPUs, integrated graphics</td>
                            </tr>
                            <tr className="border-b">
                              <td className="py-2">1.0x</td>
                              <td className="py-2">1024×1024</td>
                              <td className="py-2">Standard benchmark baseline</td>
                            </tr>
                            <tr>
                              <td className="py-2">2.0x</td>
                              <td className="py-2">2048×2048</td>
                              <td className="py-2">High-end GPUs stress test</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </section>

          {/* Performance Optimization */}
          <section className="mb-20">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">How to Make Volume Shader BM Fast</h2>
              
              <Card className="p-8 mb-6">
                <h3 className="text-2xl font-semibold mb-6">7 Steps to Optimize Performance</h3>
                <ol className="space-y-4">
                  <li className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">1</span>
                    <div>
                      <p className="font-semibold">Start with Ultra Low Preset</p>
                      <p className="text-sm text-muted-foreground">Use 2 kernel iterations and 0.25x resolution for modest GPUs</p>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">2</span>
                    <div>
                      <p className="font-semibold">Close Background Applications</p>
                      <p className="text-sm text-muted-foreground">Free up GPU resources by closing other GPU-intensive apps and browser tabs</p>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">3</span>
                    <div>
                      <p className="font-semibold">Lower Resolution Scale</p>
                      <p className="text-sm text-muted-foreground">Reduce to 0.5x or 0.75x for immediate FPS boost</p>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">4</span>
                    <div>
                      <p className="font-semibold">Decrease Kernel Iterations</p>
                      <p className="text-sm text-muted-foreground">Set to 2-4 for smooth performance on mid-range hardware</p>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">5</span>
                    <div>
                      <p className="font-semibold">Update GPU Drivers</p>
                      <p className="text-sm text-muted-foreground">Ensure latest graphics drivers for optimal WebGL performance</p>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">6</span>
                    <div>
                      <p className="font-semibold">Use Chrome or Edge Browser</p>
                      <p className="text-sm text-muted-foreground">Best WebGL performance with ANGLE renderer backend</p>
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">7</span>
                    <div>
                      <p className="font-semibold">Enable Hardware Acceleration</p>
                      <p className="text-sm text-muted-foreground">Check browser settings: chrome://settings → Advanced → System</p>
                    </div>
                  </li>
                </ol>
              </Card>

              {/* Mobile Optimization */}
              <Card className="p-6 bg-gradient-to-br from-primary/5 to-transparent">
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-primary" />
                  Mobile Device Tips
                </h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                    <span className="text-sm">Use touch gestures: single finger to rotate, pinch to zoom</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                    <span className="text-sm">Enable high-performance mode in device settings</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                    <span className="text-sm">Plug into AC power to prevent thermal throttling</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                    <span className="text-sm">Start with Ultra Low preset on phones and tablets</span>
                  </li>
                </ul>
              </Card>
            </div>
          </section>

          {/* Troubleshooting */}
          <section className="mb-20 bg-muted/30 py-16 -mx-4 px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">Troubleshooting Common Issues</h2>
              
              <div className="space-y-6">
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-2">Low FPS on high-end GPU?</h3>
                  <p className="text-muted-foreground mb-3">
                    Check if other applications are using GPU resources. Ensure GPU drivers are up to date and hardware acceleration is enabled in browser settings.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <strong>Solution:</strong> Close background apps, update drivers, check GPU usage in Task Manager
                  </p>
                </Card>

                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-2">WebGL not supported error?</h3>
                  <p className="text-muted-foreground mb-3">
                    Your browser may not have WebGL enabled or your GPU may not support it.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <strong>Solution:</strong> Update browser to latest version, enable WebGL in chrome://flags, or try a different browser
                  </p>
                </Card>

                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-2">Black screen or no rendering?</h3>
                  <p className="text-muted-foreground mb-3">
                    Shader compilation may have failed or GPU driver issue.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <strong>Solution:</strong> Refresh the page, clear browser cache, update GPU drivers, try different preset
                  </p>
                </Card>

                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-2">How to make Volume Shader no lag?</h3>
                  <p className="text-muted-foreground mb-3">
                    Persistent lag indicates GPU is overwhelmed by current settings.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <strong>Solution:</strong> Lower all settings (Ultra Low preset), reduce resolution to 0.25x, increase step size to 0.008, reduce iterations to 2
                  </p>
                </Card>
              </div>
            </div>
          </section>

          {/* Understanding Results */}
          <section className="mb-20">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">Understanding Your Results</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">FPS (Frames Per Second)</h3>
                  <p className="text-muted-foreground mb-4">
                    Higher is better. Indicates how many frames your GPU can render each second.
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>60+ FPS</span>
                      <span className="text-green-500 font-semibold">Excellent</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>30-60 FPS</span>
                      <span className="text-yellow-500 font-semibold">Good</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>&lt;30 FPS</span>
                      <span className="text-red-500 font-semibold">Needs Optimization</span>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">Frame Time (ms)</h3>
                  <p className="text-muted-foreground mb-4">
                    Lower is better. Time to render each frame in milliseconds.
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>&lt;16.6ms</span>
                      <span className="text-green-500 font-semibold">60+ FPS capable</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>16.6-33ms</span>
                      <span className="text-yellow-500 font-semibold">30-60 FPS range</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>&gt;33ms</span>
                      <span className="text-red-500 font-semibold">&lt;30 FPS</span>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">FPS Min/Max</h3>
                  <p className="text-muted-foreground">
                    Performance stability indicator. Closer values mean steadier performance. Large gaps indicate inconsistent frame delivery.
                  </p>
                </Card>

                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-3">GPU Information</h3>
                  <p className="text-muted-foreground">
                    Detected graphics card model. Helps identify your hardware for comparison with other users' results.
                  </p>
                </Card>
              </div>
            </div>
          </section>

          {/* Export & Share */}
          <section className="mb-20">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">Exporting and Sharing Results</h2>
              
              <Card className="p-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xl font-semibold mb-4">Export to CSV</h3>
                    <p className="text-muted-foreground mb-4">
                      Click "Export Results" to download a CSV file containing:
                    </p>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                        <span className="text-sm">FPS average, min, max</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                        <span className="text-sm">Frame time in milliseconds</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                        <span className="text-sm">GPU model and driver info</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                        <span className="text-sm">All render settings used</span>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold mb-4">Share on Social Media</h3>
                    <p className="text-muted-foreground mb-4">
                      Share your benchmark results directly to:
                    </p>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                        <span className="text-sm">Facebook - auto-generated post with FPS</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                        <span className="text-sm">X/Twitter - formatted tweet with stats</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5" />
                        <span className="text-sm">Copy link - share anywhere</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </Card>
            </div>
          </section>

          {/* CTA Section */}
          <section className="max-w-4xl mx-auto text-center">
            <Card className="p-12 bg-gradient-to-br from-primary/10 to-transparent">
              <h2 className="text-3xl font-bold mb-4">Ready to Test Your GPU?</h2>
              <p className="text-xl text-muted-foreground mb-8">
                Put your knowledge to practice and benchmark your graphics card now
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/gpu-test" title="Start Volume Shader Test">
                  <Button size="lg" className="text-lg px-8">
                    Start GPU Test →
                  </Button>
                </Link>
                <Link href="/#faq" title="View Frequently Asked Questions">
                  <Button size="lg" variant="outline" className="text-lg px-8">
                    View FAQ
                  </Button>
                </Link>
              </div>
            </Card>
          </section>

        </div>
      </main>

      {/* Ad 103 - before footer */}
      <EzoicAd placementId={103} />

      <Footer />
    </>
  )
}