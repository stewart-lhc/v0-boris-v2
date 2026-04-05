import { Card } from "@/components/ui/card"
import { Check, Shield, Zap, Globe, Download, Users, Award } from "lucide-react"

export function WhyChooseOurTool() {
  const features = [
    {
      icon: Shield,
      title: "100% Free & Safe",
      description: "No software downloads, no installations, and no personal data collection. Our GPU benchmark runs entirely in your browser with complete privacy protection."
    },
    {
      icon: Zap,
      title: "Instant Results",
      description: "Get real-time GPU performance metrics within seconds. Our optimized ray marching algorithm provides accurate benchmark results immediately."
    },
    {
      icon: Globe,
      title: "Universal Compatibility",
      description: "Works with AMD, NVIDIA, and Intel graphics cards across Windows, macOS, and Linux. Supports both WebGL and WebGPU technologies."
    },
    {
      icon: Download,
      title: "Export & Share",
      description: "Download your benchmark results in CSV or JSON format. Share your GPU performance with friends or compare with online databases."
    },
    {
      icon: Users,
      title: "Community Database",
      description: "Contribute to our anonymous performance database and compare your results with thousands of other graphics cards worldwide."
    },
    {
      icon: Award,
      title: "Professional Grade",
      description: "Advanced testing methodology using complex 3D fractals that stress both GPU compute units and memory bandwidth for comprehensive analysis."
    }
  ]

  const advantages = [
    "No software installation required",
    "Runs directly in web browser",
    "Cross-platform compatibility",
    "Real-time performance monitoring",
    "Multiple benchmark presets",
    "Detailed performance metrics",
    "Privacy-focused (no data tracking)",
    "Community comparison features",
    "Export capabilities (CSV/JSON)",
    "Professional-grade testing algorithms"
  ]

  return (
    <section className="py-16 lg:py-24 bg-muted/30" id="why-choose-us">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose Our GPU Benchmark Tool?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              The most comprehensive and user-friendly online GPU benchmark available,
              trusted by thousands of users worldwide for accurate graphics card performance testing.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 mb-16">
            <div>
              <h3 className="text-2xl font-semibold mb-6">
                Key Features That Set Us Apart
              </h3>
              <div className="space-y-6">
                {features.map((feature, index) => (
                  <Card key={index} className="p-6 bg-card/50">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                        <feature.icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold mb-2">
                          {feature.title}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-semibold mb-6">
                Advantages Over Traditional GPU Benchmarks
              </h3>
              <div className="bg-card rounded-lg p-6">
                <div className="grid gap-3">
                  {advantages.map((advantage, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">
                        {advantage}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 p-6 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-primary/20">
                <h4 className="text-lg font-semibold mb-3 text-primary">
                  Perfect for All Users
                </h4>
                <div className="space-y-3 text-sm">
                  <div>
                    <strong className="text-foreground">Gamers:</strong>
                    <span className="text-muted-foreground ml-2">
                      Test if your GPU can handle the latest games at desired settings
                    </span>
                  </div>
                  <div>
                    <strong className="text-foreground">Professionals:</strong>
                    <span className="text-muted-foreground ml-2">
                      Verify graphics performance for video editing, 3D rendering, and CAD work
                    </span>
                  </div>
                  <div>
                    <strong className="text-foreground">Enthusiasts:</strong>
                    <span className="text-muted-foreground ml-2">
                      Compare overclocking results and optimize system performance
                    </span>
                  </div>
                  <div>
                    <strong className="text-foreground">System Builders:</strong>
                    <span className="text-muted-foreground ml-2">
                      Validate GPU performance before and after upgrades
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Comparison */}
          <div className="bg-card rounded-lg p-8 mb-12">
            <h3 className="text-2xl font-semibold mb-6 text-center">
              Our GPU Benchmark vs Traditional Tools
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold">Feature</th>
                    <th className="text-center py-3 px-4 font-semibold text-primary">Our Tool</th>
                    <th className="text-center py-3 px-4 font-semibold text-muted-foreground">Traditional Software</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="py-3 px-4 font-medium">Installation Required</td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-500/20 text-green-500">
                        ❌ No
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-500/20 text-red-500">
                        ✅ Yes
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Cross-Platform</td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-500/20 text-green-500">
                        ✅ Yes
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-500/20 text-yellow-500">
                        ⚠️ Limited
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Real-Time Results</td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-500/20 text-green-500">
                        ✅ Yes
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-500/20 text-yellow-500">
                        ⚠️ Sometimes
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Privacy Focused</td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-500/20 text-green-500">
                        ✅ Yes
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-500/20 text-red-500">
                        ❌ No
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Community Database</td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-500/20 text-green-500">
                        ✅ Yes
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-red-500/20 text-red-500">
                        ❌ No
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Export Capabilities</td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-500/20 text-green-500">
                        ✅ CSV/JSON
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-500/20 text-yellow-500">
                        ⚠️ Limited
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <h3 className="text-2xl font-semibold mb-4">
              Ready to Test Your GPU?
            </h3>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Join thousands of users who trust our online GPU benchmark for accurate,
              reliable graphics card performance testing. Get started in seconds!
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}