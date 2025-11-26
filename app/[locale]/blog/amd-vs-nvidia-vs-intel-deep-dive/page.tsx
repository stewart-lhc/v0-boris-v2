import { Metadata } from 'next'
import { unstable_setRequestLocale } from 'next-intl/server'
import Link from 'next/link'
import { ArrowRight, Cpu, BarChart3, Zap, Settings, Activity, TrendingUp, Award } from 'lucide-react'

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  return {
    title: 'AMD vs NVIDIA vs Intel: Deep Dive | VolumeShader',
    description: 'Comprehensive comparison of GPU architectures, performance characteristics, and benchmarking considerations across major vendors.',
    keywords: ['amd vs nvidia', 'intel gpu', 'graphics card comparison', 'gpu architecture', 'gpu benchmark comparison', 'graphics performance'],
    openGraph: {
      title: 'AMD vs NVIDIA vs Intel: Deep Dive',
      description: 'Comprehensive comparison of GPU architectures and benchmarking considerations across major vendors.',
      type: 'article',
      url: 'https://volumeshader.dev/blog/amd-vs-nvidia-vs-intel-deep-dive',
      images: ['https://volumeshader.dev/og-blog-amd-nvidia-intel.jpg'],
      authors: ['VolumeShader Team'],
      publishedTime: '2024-01-08T00:00:00Z',
      modifiedTime: '2024-01-08T00:00:00Z'
    },
    twitter: {
      card: 'summary_large_image',
      title: 'AMD vs NVIDIA vs Intel: Deep Dive',
      description: 'Comprehensive GPU architecture comparison and benchmarking considerations.',
      images: ['https://volumeshader.dev/twitter-blog-amd-nvidia-intel.jpg']
    },
    alternates: {
      canonical: 'https://volumeshader.dev/blog/amd-vs-nvidia-vs-intel-deep-dive',
      languages: {
        'en': 'https://volumeshader.dev/blog/amd-vs-nvidia-vs-intel-deep-dive',
        'zh-CN': 'https://volumeshader.dev/zh-CN/blog/amd-vs-nvidia-vs-intel-deep-dive',
        'ja': 'https://volumeshader.dev/ja/blog/amd-vs-nvidia-vs-intel-deep-dive',
        'es': 'https://volumeshader.dev/es/blog/amd-vs-nvidia-vs-intel-deep-dive',
        'it': 'https://volumeshader.dev/it/blog/amd-vs-nvidia-vs-intel-deep-dive',
        'de': 'https://volumeshader.dev/de/blog/amd-vs-nvidia-vs-intel-deep-dive',
        'fr': 'https://volumeshader.dev/fr/blog/amd-vs-nvidia-vs-intel-deep-dive',
        'pt': 'https://volumeshader.dev/pt/blog/amd-vs-nvidia-vs-intel-deep-dive',
        'pl': 'https://volumeshader.dev/pl/blog/amd-vs-nvidia-vs-intel-deep-dive',
        'ru': 'https://volumeshader.dev/ru/blog/amd-vs-nvidia-vs-intel-deep-dive'
      }
    }
  }
}

export default async function AMDvsNVIDIAvsIntelPage({
  params
}: {
  params: { locale: string }
}) {
  unstable_setRequestLocale(params.locale)

  return (
    <article className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        {/* Article Header */}
        <header className="mb-12 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
              Hardware Comparison
            </span>
            <span className="text-sm text-muted-foreground">
              18 min read
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-red-400 via-green-400 to-blue-400 bg-clip-text text-transparent">
            AMD vs NVIDIA vs Intel: Deep Dive
          </h1>

          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-6">
            Comprehensive comparison of GPU architectures, performance characteristics, and benchmarking
            considerations across the three major graphics vendors.
          </p>

          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4" />
              VolumeShader Team
            </div>
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              January 8, 2024
            </div>
          </div>
        </header>

        {/* Executive Summary */}
        <section className="mb-16">
          <div className="bg-gradient-to-r from-red-500/10 via-green-500/10 to-blue-500/10 rounded-xl p-8 border border-border">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <Award className="w-6 h-6" />
              Executive Summary
            </h2>
            <div className="grid md:grid-cols-3 gap-6"
              <div className="text-center"
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
                  <Cpu className="w-8 h-8 text-red-400" />
                </div>
                <h3 className="text-xl font-semibold mb-2">AMD</h3>
                <p className="text-sm text-muted-foreground">Excellent price-to-performance ratio, strong compute capabilities, competitive ray tracing</p>
              </div>
              <div className="text-center"
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
                  <Zap className="w-8 h-8 text-green-400" />
                </div>
                <h3 className="text-xl font-semibold mb-2">NVIDIA</h3>
                <p className="text-sm text-muted-foreground">Market leader in ray tracing, AI acceleration, and professional features</p>
              </div>
              <div className="text-center"
                <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
                  <BarChart3 className="w-8 h-8 text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Intel</h3>
                <p className="text-sm text-muted-foreground">Emerging competitor with competitive performance and excellent media capabilities</p>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture Overview */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <Cpu className="w-8 h-8 text-blue-400" />
            Architecture Overview
          </h2>

          <div className="space-y-8"
            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4 text-red-400">AMD RDNA Architecture</h3>
              <div className="grid md:grid-cols-2 gap-6"
                <div>
                  <h4 className="font-semibold mb-2">Key Features</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Compute Unit (CU) based design</li>
                    <li>• High clock speed optimization</li>
                    <li>• Infinity Cache technology</li>
                    <li>• Advanced power management</li>
                    <li>• Ray accelerator units</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Strengths</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Competitive raw performance</li>
                    <li>• Excellent price-to-performance</li>
                    <li>• Strong compute capabilities</li>
                    <li>• Efficient memory subsystem</li>
                    <li>• Open-source driver support</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4 text-green-400">NVIDIA Ada Architecture</h3>
              <div className="grid md:grid-cols-2 gap-6"
                <div>
                  <h4 className="font-semibold mb-2">Key Features</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Streaming Multiprocessor (SM) design</li>
                    <li>• Dedicated RT cores for ray tracing</li>
                    <li>• Tensor cores for AI acceleration</li>
                    <li>• DLSS and AI-enhanced features</li>
                    <li>• Advanced memory compression</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Strengths</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Market-leading ray tracing performance</li>
                    <li>• Superior AI/ML acceleration</li>
                    <li>• Advanced driver optimizations</li>
                    <li>• Comprehensive software ecosystem</li>
                    <li>• Professional feature support</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4 text-blue-400">Intel Xe Architecture</h3>
              <div className="grid md:grid-cols-2 gap-6"
                <div>
                  <h4 className="font-semibold mb-2">Key Features</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Xe-core based design</li>
                    <li>• Vector and matrix engines</li>
                    <li>• Advanced media capabilities</li>
                    <li>• Integrated AI acceleration</li>
                    <li>• Efficient power management</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Strengths</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Competitive rasterization performance</li>
                    <li>• Excellent media encoding/decoding</li>
                    <li>• Strong integrated graphics</li>
                    <li>• Competitive pricing</li>
                    <li>• Rapid architectural improvements</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Performance Comparison */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-green-400" />
            Performance Comparison
          </h2>

          <div className="space-y-8"
            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-6">Gaming Performance Analysis</h3>
              <div className="overflow-x-auto"
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-3 font-semibold">GPU Tier</th>
                      <th className="text-left p-3 font-semibold text-red-400">AMD</th>
                      <th className="text-left p-3 font-semibold text-green-400">NVIDIA</th>
                      <th className="text-left p-3 font-semibold text-blue-400">Intel</th>
                    </tr>
                  </thead>
                  <tbody className="space-y-2"
                    <tr className="border-b border-border">
                      <td className="p-3 font-medium">High-End</td>
                      <td className="p-3">
                        <div><strong>RX 7900 XTX</strong></div>
                        <div className="text-sm text-muted-foreground">Excellent 4K performance</div>
                        <div className="text-sm text-green-400">Great value</div>
                      </td>
                      <td className="p-3">
                        <div><strong>RTX 4090</strong></div>
                        <div className="text-sm text-muted-foreground">Market-leading performance</div>
                        <div className="text-sm text-blue-400">Best ray tracing</div>
                      </td>
                      <td className="p-3">
                        <div><strong>Arc A770</strong></div>
                        <div className="text-sm text-muted-foreground">Competitive mid-range</div>
                        <div className="text-sm text-yellow-400">Good value</div>
                      </td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="p-3 font-medium">Mid-Range</td>
                      <td className="p-3">
                        <div><strong>RX 7800 XT</strong></div>
                        <div className="text-sm text-muted-foreground">Strong 1440p performer</div>
                        <div className="text-sm text-green-400">16GB VRAM</div>
                      </td>
                      <td className="p-3">
                        <div><strong>RTX 4070</strong></div>
                        <div className="text-sm text-muted-foreground">Excellent DLSS support</div>
                        <div className="text-sm text-blue-400">Efficient design</div>
                      </td>
                      <td className="p-3">
                        <div><strong>Arc A750</strong></div>
                        <div className="text-sm text-muted-foreground">Entry-level gaming</div>
                        <div className="text-sm text-yellow-400">Budget-friendly</div>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-medium">Entry-Level</td>
                      <td className="p-3">
                        <div><strong>RX 7600</strong></div>
                        <div className="text-sm text-muted-foreground">Solid 1080p gaming</div>
                        <div className="text-sm text-green-400">Good efficiency</div>
                      </td>
                      <td className="p-3">
                        <div><strong>RTX 4060</strong></div>
                        <div className="text-sm text-muted-foreground">Feature-rich entry</div>
                        <div className="text-sm text-blue-400">DLSS 3 support</div>
                      </td>
                      <td className="p-3">
                        <div><strong>Arc A580</strong></div>
                        <div className="text-sm text-muted-foreground">Basic gaming needs</div>
                        <div className="text-sm text-yellow-400">Competitive pricing</div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-6">Ray Tracing Performance</h3>
              <p className="mb-4">Ray tracing represents one of the most significant architectural differences:</p>

              <div className="grid md:grid-cols-3 gap-6"
                <div className="bg-red-500/10 rounded-lg p-4 border border-red-500/20"
                  <h4 className="font-semibold mb-2 text-red-400">AMD RDNA 2/3</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Ray accelerator units per CU</li>
                    <li>• Competitive performance in rasterization-heavy scenes</li>
                    <li>• Efficient hybrid rendering</li>
                    <li>• FSR for upscaling support</li>
                  </ul>
                </div>

                <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/20"
                  <h4 className="font-semibold mb-2 text-green-400">NVIDIA Ada</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Dedicated 3rd gen RT cores</li>
                    <li>• Market-leading ray tracing performance</li>
                    <li>• Efficient RT core utilization</li>
                    <li>• DLSS 3 frame generation</li>
                  </ul>
                </div>

                <div className="bg-blue-500/10 rounded-lg p-4 border border-blue-500/20"
                  <h4 className="font-semibold mb-2 text-blue-400">Intel Xe-HPG</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Ray tracing units per Xe-core</li>
                    <li>• Competitive entry-level RT performance</li>
                    <li>• Efficient hybrid implementation</li>
                    <li>• XeSS upscaling technology</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Benchmarking Considerations */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <Settings className="w-8 h-8 text-purple-400" />
            Benchmarking Considerations
          </h2>

          <div className="space-y-8"
            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4">Vendor-Specific Optimizations</h3>
              <p className="mb-4">Each vendor implements different optimizations that can affect benchmark results:</p>

              <div className="grid md:grid-cols-3 gap-6"
                <div className="bg-red-500/10 rounded-lg p-4 border border-red-500/20"
                  <h4 className="font-semibold mb-2 text-red-400">AMD Optimizations</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• FidelityFX technologies</li>
                    <li>• Smart Access Memory (SAM)</li>
                    <li>• Anti-lag technologies</li>
                    <li>• Radeon Boost</li>
                  </ul>
                </div>

                <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/20"
                  <h4 className="font-semibold mb-2 text-green-400">NVIDIA Optimizations</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• DLSS (Deep Learning Super Sampling)</li>
                    <li>• Reflex low-latency technology</li>
                    <li>• G-Sync compatibility</li>
                    <li>• RTX IO</li>
                  </ul>
                </div>

                <div className="bg-blue-500/10 rounded-lg p-4 border border-blue-500/20"
                  <h4 className="font-semibold mb-2 text-blue-400">Intel Optimizations</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• XeSS (Xe Super Sampling)</li>
                    <li>• Endurance Gaming</li>
                    <li>• Adaptive VSync</li>
                    <li>• Advanced media features</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4">Testing Methodology</h3>
              <p className="mb-4">For fair comparison across vendors, follow these guidelines:</p>

              <div className="space-y-4"
                <div className="bg-muted rounded-lg p-4"
                  <h4 className="font-semibold mb-2">1. Standardize Settings</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Use identical quality presets</li>
                    <li>• Disable vendor-specific features</li>
                    <li>• Match resolution and refresh rates</li>
                    <li>• Consistent thermal conditions</li>
                  </ul>
                </div>

                <div className="bg-muted rounded-lg p-4"
                  <h4 className="font-semibold mb-2">2. Test Multiple Scenarios</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Pure rasterization workloads</li>
                    <li>• Ray tracing enabled scenarios</li>
                    <li>• Compute-intensive applications</li>
                    <li>• Various resolution targets</li>
                  </ul>
                </div>

                <div className="bg-muted rounded-lg p-4"
                  <h4 className="font-semibold mb-2">3. Statistical Analysis</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Multiple benchmark runs</li>
                    <li>• Average and percentile analysis</li>
                    <li>• Variance assessment</li>
                    <li>• Confidence intervals</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Market Position and Future */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-cyan-400" />
            Market Position and Future Outlook
          </h2>

          <div className="space-y-8"
            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4">Current Market Share</h3>
              <div className="grid md:grid-cols-3 gap-6"
                <div className="text-center"
                  <div className="text-3xl font-bold text-red-400 mb-2">~20%</div>
                  <div className="font-semibold">AMD</div>
                  <div className="text-sm text-muted-foreground">Strong in mid-range segment</div>
                </div>
                <div className="text-center"
                  <div className="text-3xl font-bold text-green-400 mb-2">~75%</div>
                  <div className="font-semibold">NVIDIA</div>
                  <div className="text-sm text-muted-foreground">Dominant market leader</div>
                </div>
                <div className="text-center"
                  <div className="text-3xl font-bold text-blue-400 mb-2">~5%</div>
                  <div className="font-semibold">Intel</div>
                  <div className="text-sm text-muted-foreground">Emerging competitor</div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4">Future Technology Roadmap</h3>
              <p className="mb-4">Each vendor is pursuing different technological strategies for future generations:</p>

              <div className="grid md:grid-cols-3 gap-6"
                <div className="bg-red-500/10 rounded-lg p-4 border border-red-500/20"
                  <h4 className="font-semibold mb-2 text-red-400">AMD Focus</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• RDNA 4 architecture improvements</li>
                    <li>• Enhanced ray tracing capabilities</li>
                    <li>• AI acceleration integration</li>
                    <li>• Continued price competitiveness</li>
                  </ul>
                </div>

                <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/20"
                  <h4 className="font-semibold mb-2 text-green-400">NVIDIA Focus</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Ada Lovelace successor</li>
                    <li>• Enhanced AI capabilities</li>
                    <li>• Advanced ray tracing features</li>
                    <li>• Professional market expansion</li>
                  </ul>
                </div>

                <div className="bg-blue-500/10 rounded-lg p-4 border border-blue-500/20"
                  <h4 className="font-semibold mb-2 text-blue-400">Intel Focus</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Battlemage architecture</li>
                    <li>• Integrated + discrete strategy</li>
                    <li>• Enhanced media capabilities</li>
                    <li>• Process technology advantages</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Conclusion */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-6">Conclusion</h2>
          <p className="text-lg mb-6">
            The GPU market offers compelling options from all three major vendors, each with distinct
            advantages and target markets. AMD provides excellent price-to-performance ratios and strong
            compute capabilities, NVIDIA leads in ray tracing and AI acceleration, while Intel offers
            competitive alternatives with excellent media features and attractive pricing.
          </p>

          <p className="mb-6">
            For benchmarking and performance analysis, understanding each vendor's architectural strengths
            and optimization approaches is crucial for fair comparison and informed decision-making.
            The competitive landscape continues to evolve, benefiting consumers with improved performance
            and features across all segments.
          </p>

          <div className="bg-gradient-to-r from-red-500/10 via-green-500/10 to-blue-500/10 rounded-xl p-6 border border-border"
            <h3 className="text-xl font-semibold mb-4">Key Recommendations</h3>
            <ul className="space-y-2"
              <li className="flex items-start gap-2"
                <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0" />
                <span>Consider AMD for excellent price-to-performance in gaming and compute workloads</span>
              </li>
              <li className="flex items-start gap-2"
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                <span>Choose NVIDIA for best ray tracing, AI acceleration, and professional features</span>
              </li>
              <li className="flex items-start gap-2"
                <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 flex-shrink-0" />
                <span>Evaluate Intel for competitive performance with excellent media capabilities</span>
              </li>
              <li className="flex items-start gap-2"
                <div className="w-2 h-2 bg-orange-400 rounded-full mt-2 flex-shrink-0" />
                <span>Test your specific use cases with our <Link href="/gpu-test" className="text-blue-400 hover:text-blue-300">WebGL GPU benchmark</Link></span>
              </li>
            </ul>
          </div>
        </section>

        {/* Related Articles */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-8">Related Articles</h2>
          <div className="grid md:grid-cols-2 gap-6"
            <Link
              href="/blog/how-to-benchmark-gpu"
              className="bg-card rounded-xl p-6 border border-border hover:border-blue-500/50 transition-colors group"
            >
              <h3 className="text-xl font-semibold mb-3 group-hover:text-blue-400">How to Benchmark Your GPU: Complete Guide</h3>
              <p className="text-muted-foreground mb-4">Master GPU benchmarking with comprehensive techniques, tools, and performance analysis.</p>
              <div className="text-blue-400 font-medium">Read more →</div>
            </Link>

            <Link
              href="/blog/gpu-performance-metrics-explained"
              className="bg-card rounded-xl p-6 border border-border hover:border-blue-500/50 transition-colors group"
            >
              <h3 className="text-xl font-semibold mb-3 group-hover:text-blue-400">GPU Performance Metrics Explained</h3>
              <p className="text-muted-foreground mb-4">Understanding FPS, frame times, memory bandwidth, and other critical GPU benchmarking metrics.</p>
              <div className="text-blue-400 font-medium">Read more →</div>
            </Link>
          </div>
        </section>
      </div>
    </article>
  )
}