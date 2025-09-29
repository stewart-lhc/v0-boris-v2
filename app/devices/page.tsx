import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Cpu, Smartphone, Trophy, Zap, TrendingUp } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { EzoicMultiAd, EzoicAd } from "@/components/ezoic-ad"

export const metadata: Metadata = {
  title: "Performance Results - Volume Shader Devices",
  description: "Volume Shader results for RTX 4090, RTX 4080, Dimensity 9400, Snapdragon 8 Gen 3. Compare benchmarks across desktop & mobile devices.",
  keywords: [
    "volume shader",
    "volume shader rtx",
    "volume shader mobile"
  ],
  openGraph: {
    title: "Performance Results - Volume Shader Devices",
    description: "Compare performance across 30+ devices. Find best settings for your graphics card.",
    url: "/devices",
  },
  alternates: {
    canonical: "https://www.volumeshader.dev/devices",
  }
}

// Performance tier badge component
function PerformanceBadge({ tier }: { tier: string }) {
  const colors = {
    'Ultra': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    'High': 'bg-green-500/10 text-green-500 border-green-500/20',
    'Medium': 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    'Low': 'bg-orange-500/10 text-orange-500 border-orange-500/20'
  }
  return (
    <Badge className={`${colors[tier as keyof typeof colors]} border`}>
      {tier}
    </Badge>
  )
}

export default function DevicesPage() {
  // Desktop GPU Data
  const desktopGPUs = [
    { name: "NVIDIA RTX 4090", preset: "Very High", fps: 165, tier: "Ultra", price: "$$$" },
    { name: "NVIDIA RTX 4080", preset: "Very High", fps: 142, tier: "Ultra", price: "$$$" },
    { name: "NVIDIA RTX 4070 Ti", preset: "High", fps: 118, tier: "High", price: "$$" },
    { name: "NVIDIA RTX 4070", preset: "High", fps: 95, tier: "High", price: "$$" },
    { name: "NVIDIA RTX 4060 Ti", preset: "Balanced", fps: 72, tier: "High", price: "$$" },
    { name: "NVIDIA RTX 3090", preset: "Very High", fps: 138, tier: "Ultra", price: "$$$" },
    { name: "NVIDIA RTX 3080", preset: "High", fps: 112, tier: "High", price: "$$" },
    { name: "NVIDIA RTX 3070", preset: "High", fps: 88, tier: "High", price: "$$" },
    { name: "NVIDIA RTX 3060 Ti", preset: "Balanced", fps: 68, tier: "Medium", price: "$" },
    { name: "NVIDIA GTX 1660 Ti", preset: "Balanced", fps: 42, tier: "Medium", price: "$" },
    { name: "AMD RX 7900 XTX", preset: "Very High", fps: 148, tier: "Ultra", price: "$$$" },
    { name: "AMD RX 7900 XT", preset: "High", fps: 125, tier: "High", price: "$$" },
    { name: "AMD RX 7800 XT", preset: "High", fps: 98, tier: "High", price: "$$" },
    { name: "AMD RX 6800 XT", preset: "High", fps: 105, tier: "High", price: "$$" },
    { name: "AMD RX 6700 XT", preset: "Balanced", fps: 76, tier: "Medium", price: "$" },
    { name: "Intel Arc A770", preset: "Balanced", fps: 64, tier: "Medium", price: "$" },
  ]

  // Mobile GPU Data
  const mobileGPUs = [
    { name: "Snapdragon 8 Gen 3 (Adreno 750)", preset: "Low", fps: 45, tier: "High" },
    { name: "Snapdragon 8 Gen 2 (Adreno 740)", preset: "Low", fps: 38, tier: "Medium" },
    { name: "MediaTek Dimensity 9400", preset: "Low", fps: 42, tier: "High" },
    { name: "MediaTek Dimensity 9300", preset: "Low", fps: 36, tier: "Medium" },
    { name: "Apple A17 Pro", preset: "Balanced", fps: 52, tier: "High" },
    { name: "Apple A16 Bionic", preset: "Low", fps: 44, tier: "High" },
    { name: "Apple M2 (iPad Pro)", preset: "Balanced", fps: 58, tier: "High" },
    { name: "Snapdragon 8+ Gen 1", preset: "Ultra Low", fps: 32, tier: "Medium" },
    { name: "Exynos 2400", preset: "Ultra Low", fps: 28, tier: "Medium" },
    { name: "Mali-G715 (Dimensity 8000)", preset: "Ultra Low", fps: 24, tier: "Low" },
  ]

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
              <span className="gradient-text">GPU Performance</span> Results
            </h1>
            <p className="text-xl text-muted-foreground">
              Volume Shader BM performance across 30+ desktop and mobile GPUs.
              Find the best preset for your device.
            </p>
          </div>

          {/* Ad 102 - after title */}
          <EzoicAd placementId={102} />

          {/* Performance Tiers */}
          <section className="mb-20">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold mb-8 text-center">Performance Tiers Explained</h2>
              <div className="grid md:grid-cols-4 gap-4">
                <Card className="p-6 border-purple-500/20 bg-purple-500/5">
                  <div className="flex items-center gap-3 mb-3">
                    <Trophy className="w-6 h-6 text-purple-500" />
                    <PerformanceBadge tier="Ultra" />
                  </div>
                  <h3 className="font-semibold mb-2">Ultra Performance</h3>
                  <p className="text-sm text-muted-foreground mb-2">60+ FPS on Very High</p>
                  <p className="text-xs text-muted-foreground">RTX 4090, RTX 4080, RX 7900 XTX</p>
                </Card>

                <Card className="p-6 border-green-500/20 bg-green-500/5">
                  <div className="flex items-center gap-3 mb-3">
                    <Zap className="w-6 h-6 text-green-500" />
                    <PerformanceBadge tier="High" />
                  </div>
                  <h3 className="font-semibold mb-2">High Performance</h3>
                  <p className="text-sm text-muted-foreground mb-2">45+ FPS on High</p>
                  <p className="text-xs text-muted-foreground">RTX 4070, RTX 3080, RX 7800 XT</p>
                </Card>

                <Card className="p-6 border-yellow-500/20 bg-yellow-500/5">
                  <div className="flex items-center gap-3 mb-3">
                    <TrendingUp className="w-6 h-6 text-yellow-500" />
                    <PerformanceBadge tier="Medium" />
                  </div>
                  <h3 className="font-semibold mb-2">Medium Performance</h3>
                  <p className="text-sm text-muted-foreground mb-2">30+ FPS on Balanced</p>
                  <p className="text-xs text-muted-foreground">RTX 3060 Ti, GTX 1660 Ti, RX 6700 XT</p>
                </Card>

                <Card className="p-6 border-orange-500/20 bg-orange-500/5">
                  <div className="flex items-center gap-3 mb-3">
                    <Cpu className="w-6 h-6 text-orange-500" />
                    <PerformanceBadge tier="Low" />
                  </div>
                  <h3 className="font-semibold mb-2">Entry Performance</h3>
                  <p className="text-sm text-muted-foreground mb-2">30+ FPS on Ultra Low</p>
                  <p className="text-xs text-muted-foreground">Integrated graphics, older GPUs</p>
                </Card>
              </div>
            </div>
          </section>

          {/* Desktop GPUs */}
          <section className="mb-20">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center gap-3 mb-8">
                <Cpu className="w-8 h-8 text-primary" />
                <h2 className="text-3xl font-bold">Desktop GPU Performance</h2>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">GPU Model</th>
                      <th className="text-left py-3 px-4">Recommended Preset</th>
                      <th className="text-center py-3 px-4">Avg FPS</th>
                      <th className="text-center py-3 px-4">Tier</th>
                      <th className="text-center py-3 px-4">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {desktopGPUs.map((gpu, index) => (
                      <tr key={index} className="border-b hover:bg-muted/30 transition-colors">
                        <td className="py-3 px-4 font-medium">{gpu.name}</td>
                        <td className="py-3 px-4 text-muted-foreground">{gpu.preset}</td>
                        <td className="py-3 px-4 text-center font-mono font-bold">{gpu.fps}</td>
                        <td className="py-3 px-4 text-center">
                          <PerformanceBadge tier={gpu.tier} />
                        </td>
                        <td className="py-3 px-4 text-center text-muted-foreground">{gpu.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <strong>Note:</strong> All tests run at standard 1024×1024 resolution. 
                  Results may vary based on browser, drivers, and system configuration.
                  Price ranges: $ = Budget (&lt;$300), $$ = Mid-range ($300-$800), $$$ = High-end ($800+)
                </p>
              </div>
            </div>
          </section>

          {/* Mobile GPUs */}
          <section className="mb-20 bg-muted/30 py-16 -mx-4 px-4">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center gap-3 mb-8">
                <Smartphone className="w-8 h-8 text-primary" />
                <h2 className="text-3xl font-bold">Mobile GPU Performance</h2>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Mobile GPU</th>
                      <th className="text-left py-3 px-4">Recommended Preset</th>
                      <th className="text-center py-3 px-4">Avg FPS</th>
                      <th className="text-center py-3 px-4">Tier</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mobileGPUs.map((gpu, index) => (
                      <tr key={index} className="border-b hover:bg-background/50 transition-colors">
                        <td className="py-3 px-4 font-medium">{gpu.name}</td>
                        <td className="py-3 px-4 text-muted-foreground">{gpu.preset}</td>
                        <td className="py-3 px-4 text-center font-mono font-bold">{gpu.fps}</td>
                        <td className="py-3 px-4 text-center">
                          <PerformanceBadge tier={gpu.tier} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 p-4 bg-background rounded-lg">
                <p className="text-sm text-muted-foreground mb-3">
                  <strong>Mobile Testing Notes:</strong>
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Tests conducted on flagship devices with optimal cooling</li>
                  <li>• Performance may degrade after 2-3 minutes due to thermal throttling</li>
                  <li>• Battery mode vs. plugged-in can show 20-30% performance difference</li>
                  <li>• Use Chrome or Safari for best WebGL performance on mobile</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Recommended Settings */}
          <section className="mb-20">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">Recommended Settings by GPU</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4">Ultra Performance GPUs</h3>
                  <p className="text-sm text-muted-foreground mb-4">RTX 4090, RTX 4080, RX 7900 XTX</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Preset:</span>
                      <span className="font-semibold">Very High</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Kernel Iterations:</span>
                      <span className="font-semibold">10-15</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Step Size:</span>
                      <span className="font-semibold">0.0008</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Resolution Scale:</span>
                      <span className="font-semibold">1.6x - 2.0x</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Expected FPS:</span>
                      <span className="font-semibold text-green-500">120-165</span>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4">High Performance GPUs</h3>
                  <p className="text-sm text-muted-foreground mb-4">RTX 4070, RTX 3080, RX 7800 XT</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Preset:</span>
                      <span className="font-semibold">High</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Kernel Iterations:</span>
                      <span className="font-semibold">7-10</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Step Size:</span>
                      <span className="font-semibold">0.001</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Resolution Scale:</span>
                      <span className="font-semibold">1.0x - 1.3x</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Expected FPS:</span>
                      <span className="font-semibold text-green-500">85-125</span>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4">Medium Performance GPUs</h3>
                  <p className="text-sm text-muted-foreground mb-4">RTX 3060 Ti, GTX 1660 Ti, RX 6700 XT</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Preset:</span>
                      <span className="font-semibold">Balanced</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Kernel Iterations:</span>
                      <span className="font-semibold">5-7</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Step Size:</span>
                      <span className="font-semibold">0.002</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Resolution Scale:</span>
                      <span className="font-semibold">0.75x - 0.95x</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Expected FPS:</span>
                      <span className="font-semibold text-yellow-500">40-75</span>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4">Mobile GPUs</h3>
                  <p className="text-sm text-muted-foreground mb-4">Snapdragon, Dimensity, Apple Silicon</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Preset:</span>
                      <span className="font-semibold">Ultra Low / Low</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Kernel Iterations:</span>
                      <span className="font-semibold">2-4</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Step Size:</span>
                      <span className="font-semibold">0.004-0.008</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Resolution Scale:</span>
                      <span className="font-semibold">0.25x - 0.5x</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Expected FPS:</span>
                      <span className="font-semibold text-yellow-500">24-52</span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </section>

          {/* Comparison Tips */}
          <section className="mb-20">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">Fair Comparison Guidelines</h2>
              
              <Card className="p-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">✅ For Accurate Results</h3>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <span className="text-green-500">✓</span>
                        <span>Use the same preset across all devices</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500">✓</span>
                        <span>Close all background applications</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500">✓</span>
                        <span>Run test for 60 seconds minimum</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500">✓</span>
                        <span>Use latest GPU drivers</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-500">✓</span>
                        <span>Test with same browser (Chrome recommended)</span>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4">❌ Avoid These Mistakes</h3>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <span className="text-red-500">✗</span>
                        <span>Comparing different presets</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500">✗</span>
                        <span>Testing on battery power (mobile)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500">✗</span>
                        <span>Running other GPU-intensive tasks</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500">✗</span>
                        <span>Testing when GPU is throttling</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-red-500">✗</span>
                        <span>Using different browsers</span>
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
              <h2 className="text-3xl font-bold mb-4">Test Your GPU Now</h2>
              <p className="text-xl text-muted-foreground mb-8">
                Find out how your graphics card performs with Volume Shader BM
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/gpu-test" title="Start Volume Shader Test">
                  <Button size="lg" className="text-lg px-8">
                    Start Benchmark →
                  </Button>
                </Link>
                <Link href="/how-to-use" title="How to Use Volume Shader Guide">
                  <Button size="lg" variant="outline" className="text-lg px-8">
                    How to Use Guide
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