import { Metadata } from 'next'
import { unstable_setRequestLocale } from 'next-intl/server'
import Link from 'next/link'
import { ArrowRight, Zap, Cpu, BarChart3, Code, Layers, Activity, Eye } from 'lucide-react'

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  return {
    title: 'Ray Marching Performance Analysis | VolumeShader',
    description: 'Technical deep dive into ray marching algorithms, performance characteristics, and optimization techniques for volume rendering.',
    keywords: ['ray marching', 'volume rendering', 'shader performance', '3d graphics', 'webgl volume rendering', 'ray tracing'],
    openGraph: {
      title: 'Ray Marching Performance Analysis',
      description: 'Technical deep dive into ray marching algorithms and optimization techniques for volume rendering.',
      type: 'article',
      url: 'https://volumeshader.dev/blog/ray-marching-performance-analysis',
      images: ['https://volumeshader.dev/og-blog-ray-marching.jpg'],
      authors: ['VolumeShader Team'],
      publishedTime: '2023-12-25T00:00:00Z',
      modifiedTime: '2023-12-25T00:00:00Z'
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Ray Marching Performance Analysis',
      description: 'Technical analysis of ray marching algorithms and GPU performance characteristics.',
      images: ['https://volumeshader.dev/twitter-blog-ray-marching.jpg']
    },
    alternates: {
      canonical: 'https://volumeshader.dev/blog/ray-marching-performance-analysis',
      languages: {
        'en': 'https://volumeshader.dev/blog/ray-marching-performance-analysis',
        'zh-CN': 'https://volumeshader.dev/zh-CN/blog/ray-marching-performance-analysis',
        'ja': 'https://volumeshader.dev/ja/blog/ray-marching-performance-analysis',
        'es': 'https://volumeshader.dev/es/blog/ray-marching-performance-analysis',
        'it': 'https://volumeshader.dev/it/blog/ray-marching-performance-analysis',
        'de': 'https://volumeshader.dev/de/blog/ray-marching-performance-analysis',
        'fr': 'https://volumeshader.dev/fr/blog/ray-marching-performance-analysis',
        'pt': 'https://volumeshader.dev/pt/blog/ray-marching-performance-analysis',
        'pl': 'https://volumeshader.dev/pl/blog/ray-marching-performance-analysis',
        'ru': 'https://volumeshader.dev/ru/blog/ray-marching-performance-analysis'
      }
    }
  }
}

export default async function RayMarchingPerformancePage({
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
            <span className="bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-medium">
              Volume Rendering
            </span>
            <span className="text-sm text-muted-foreground">
              16 min read
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-blue-600 bg-clip-text text-transparent">
            Ray Marching Performance Analysis
          </h1>

          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-6">
            Technical deep dive into ray marching algorithms, performance characteristics, and
            optimization techniques for volume rendering on modern GPUs.
          </p>

          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4" />
              VolumeShader Team
            </div>
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              December 25, 2023
            </div>
          </div>
        </header>

        {/* Overview */}
        <section className="mb-16">
          <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-xl p-8 border border-border">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <Eye className="w-6 h-6" />
              Ray Marching Overview
            </h2>
            <p className="text-lg mb-4">
              Ray marching is a fundamental technique for rendering volumetric data, used extensively in
              medical imaging, scientific visualization, and special effects. Unlike traditional polygon-based
              rendering, ray marching samples 3D data along camera rays to create detailed volumetric images.
            </p>
            <p className="mb-6">
              This analysis examines the computational complexity, GPU performance characteristics, and
              optimization strategies for real-time ray marching applications.
            </p>
            <div className="grid md:grid-cols-3 gap-6"
              <div className="text-center"
                <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
                  <Zap className="w-8 h-8 text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">High Computational Cost</h3>
                <p className="text-sm text-muted-foreground">Requires hundreds of texture samples per pixel</p>
              </div>
              <div className="text-center"
                <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
                  <Layers className="w-8 h-8 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Memory Intensive</h3>
                <p className="text-sm text-muted-foreground">3D texture access patterns challenge memory bandwidth</p>
              </div>
              <div className="text-center"
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4"
                  <Cpu className="w-8 h-8 text-green-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">GPU Architecture Dependent</h3>
                <p className="text-sm text-muted-foreground">Performance varies significantly across GPU generations</p>
              </div>
            </div>
          </div>
        </section>

        {/* Algorithm Fundamentals */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <Code className="w-8 h-8 text-blue-400" />
            Algorithm Fundamentals
          </h2>

          <div className="space-y-8"
            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4">Basic Ray Marching Algorithm</h3>
              <p className="mb-4">The fundamental ray marching algorithm samples volume data along view rays:</p>

              <div className="bg-muted rounded-lg p-4 mb-6"
                <code className="text-sm">{`
// Basic ray marching shader
vec4 rayMarch(vec3 rayOrigin, vec3 rayDir) {
    vec4 color = vec4(0.0);
    float depth = 0.0;

    for (int i = 0; i < MAX_STEPS; i++) {
        vec3 pos = rayOrigin + rayDir * depth;

        // Sample volume data
        float density = texture(volumeTexture, pos).r;

        // Apply transfer function
        vec4 sampleColor = texture(transferFunction, density);

        // Alpha blending
        color.rgb += (1.0 - color.a) * sampleColor.a * sampleColor.rgb;
        color.a += (1.0 - color.a) * sampleColor.a;

        // Early termination
        if (color.a > 0.95) break;

        depth += stepSize;
        if (depth > maxDepth) break;
    }

    return color;
}
`}</code>
              </div>

              <div className="bg-yellow-500/10 rounded-lg p-4 border border-yellow-500/20"
                <strong>Computational Complexity:</strong> O(n) where n is the number of steps along the ray.
                Each step requires texture sampling and transfer function evaluation.
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4">Performance Bottlenecks</h3>
              <div className="grid md:grid-cols-2 gap-6"
                <div>
                  <h4 className="font-semibold mb-2 text-red-400">Memory Bandwidth Limited</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• 3D texture sampling overhead</li>
                    <li>• Cache thrashing with random access</li>
                    <li>• Transfer function texture fetches</li>
                    <li>• Multiple samples per pixel</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-orange-400">Compute Limited</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Transfer function evaluation</li>
                    <li>• Alpha blending calculations</li>
                    <li>• Early termination logic</li>
                    <li>• Lighting calculations</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* GPU Architecture Impact */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <Cpu className="w-8 h-8 text-green-400" />
            GPU Architecture Impact
          </h2>

          <div className="space-y-8"
            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4">NVIDIA RTX Series Performance</h3>
              <div className="grid md:grid-cols-2 gap-6"
                <div>
                  <h4 className="font-semibold mb-2 text-green-400">Strengths</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• High memory bandwidth (GDDR6X)</li>
                    <li>• Large L2 cache (Ada architecture)</li>
                    <li>• Efficient shader execution</li>
                    <li>• Advanced memory compression</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-yellow-400">Considerations</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Power consumption under sustained load</li>
                    <li>• Thermal throttling in compact systems</li>
                    <li>• Memory capacity limitations</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4">AMD RDNA Performance</h3>
              <div className="grid md:grid-cols-2 gap-6"
                <div>
                  <h4 className="font-semibold mb-2 text-red-400">Strengths</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Infinity Cache reduces memory pressure</li>
                    <li>• High clock speed optimization</li>
                    <li>• Competitive memory bandwidth</li>
                    <li>• Efficient power usage</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-yellow-400">Considerations</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• Smaller cache compared to NVIDIA</li>
                    <li>• Driver overhead in some scenarios</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4">Performance Scaling Analysis</h3>
              <div className="overflow-x-auto"
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-3 font-semibold">GPU Generation</th>
                      <th className="text-left p-3 font-semibold">Relative Performance</th>
                      <th className="text-left p-3 font-semibold">Key Improvements</th>
                      <th className="text-left p-3 font-semibold">Memory Bandwidth</th>
                    </tr>
                  </thead>
                  <tbody className="space-y-2"
                    <tr className="border-b border-border">
                      <td className="p-3 font-medium">RTX 30 Series</td>
                      <td className="p-3">100% (baseline)</td>
                      <td className="p-3">GDDR6X, 2nd gen RT cores</td>
                      <td className="p-3">760 GB/s (RTX 3090)</td>
                    </tr>
                    <tr className="border-b border-border"
003e                      <td className="p-3 font-medium">RTX 40 Series</td>
                      <td className="p-3">140-200%</td>
                      <td className="p-3">Ada architecture, large L2 cache</td>
                      <td className="p-3">1008 GB/s (RTX 4090)</td>
                    </tr>
                    <tr className="border-b border-border"
                      <td className="p-3 font-medium">RX 6000 Series</td>
                      <td className="p-3">90-120%</td>
                      <td className="p-3">RDNA2, Infinity Cache</td>
                      <td className="p-3">512 GB/s (RX 6900 XT)</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-medium">RX 7000 Series</td>
                      <td className="p-3">130-180%</td>
                      <td className="p-3">RDNA3, chiplet design</td>
                      <td className="p-3">960 GB/s (RX 7900 XTX)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Optimization Techniques */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <Zap className="w-8 h-8 text-orange-400" />
            Optimization Techniques
          </h2>

          <div className="space-y-8"
            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4">Early Ray Termination</h3>
              <p className="mb-4">Stop ray marching when accumulated opacity reaches near-opacity:</p>

              <div className="bg-muted rounded-lg p-4 mb-4"
                <code className="text-sm">{`
// Optimized early termination
vec4 rayMarch(vec3 rayOrigin, vec3 rayDir) {
    vec4 color = vec4(0.0);
    float depth = 0.0;

    for (int i = 0; i < MAX_STEPS; i++) {
        vec3 pos = rayOrigin + rayDir * depth;
        float density = texture(volumeTexture, pos).r;

        if (density > 0.0) {
            vec4 sampleColor = texture(transferFunction, density);

            // Alpha blending
            float alpha = sampleColor.a * stepSize * density;
            color.rgb += (1.0 - color.a) * alpha * sampleColor.rgb;
            color.a += (1.0 - color.a) * alpha;

            // Early termination at 95% opacity
            if (color.a > 0.95) break;
        }

        depth += stepSize;
        if (depth > maxDepth) break;
    }

    return color;
}
`}</code>
              </div>

              <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/20"
                <strong>Performance Impact:</strong> Early termination can reduce computational cost by 30-70%
                depending on volume density and transfer function.
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4">Adaptive Step Size</h3>
              <p className="mb-4">Use larger steps in empty regions and smaller steps near surfaces:</p>

              <div className="bg-muted rounded-lg p-4 mb-4"
                <code className="text-sm">{`
// Adaptive step size based on local density
float getAdaptiveStepSize(vec3 pos, float baseStep) {
    float density = texture(volumeTexture, pos).r;

    // Larger steps in empty space
    if (density < 0.05) {
        return baseStep * 4.0;
    }
    // Smaller steps near surfaces
    else if (density > 0.5) {
        return baseStep * 0.5;
    }
    // Medium steps for intermediate densities
    else {
        return baseStep;
    }
}
`}</code>
              </div>

              <div className="bg-blue-500/10 rounded-lg p-4 border border-blue-500/20"
                <strong>Benefits:</strong> Reduces total samples while maintaining visual quality in
                important regions.
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border"
              <h3 className="text-2xl font-semibold mb-4">Level-of-Detail (LOD) Optimization</h3>
              <p className="mb-4">Use different volume resolutions based on viewing distance and importance:</p>

              <div className="grid md:grid-cols-2 gap-6"
                <div>
                  <h4 className="font-semibold mb-2">Implementation Strategy</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• High-resolution volume for close objects</li>
                    <li>• Medium resolution for mid-range</li>
                    <li>• Low resolution for distant objects</li>
                    <li>• Smooth transitions between LODs</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Performance Gains</h4>
                  <ul className="space-y-1 text-sm"
                    <li>• 4x performance improvement for distant objects</li>
                    <li>• Reduced memory bandwidth usage</li>
                    <li>• Better cache utilization</li>
                    <li>• Maintained visual quality</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Real-world Performance Results */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-red-400" />
            Real-world Performance Results
          </h2>

          <div className="bg-card rounded-xl p-6 border border-border"
            <h3 className="text-2xl font-semibold mb-4">VolumeShader Benchmark Results</h3>
            <p className="mb-4">Our <Link href="/gpu-test" className="text-blue-400 hover:text-blue-300">WebGL volume rendering benchmark</Link>
            demonstrates typical ray marching performance across different GPU architectures:</p>

            <div className="grid md:grid-cols-2 gap-6 mb-6"
              <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/20"
                <h4 className="font-semibold mb-2 text-green-400">Optimized Implementation</h4>
                <div className="space-y-2 text-sm"
                  <div><strong>RTX 4070:</strong> 1440p @ 60+ FPS</div>
                  <div><strong>RX 7800 XT:</strong> 1440p @ 55+ FPS</div>
                  <div><strong>Arc A770:</strong> 1080p @ 45+ FPS</div>
                </div>
              </div>

              <div className="bg-orange-500/10 rounded-lg p-4 border border-orange-500/20"
                <h4 className="font-semibold mb-2 text-orange-400">Basic Implementation</h4>
                <div className="space-y-2 text-sm"
                  <div><strong>RTX 4070:</strong> 1080p @ 30 FPS</div>
                  <div><strong>RX 7800 XT:</strong> 1080p @ 25 FPS</div>
                  <div><strong>Arc A770:</strong> 720p @ 25 FPS</div>
                </div>
              </div>
            </div>

            <div className="bg-blue-500/10 rounded-lg p-4 border border-blue-500/20"
              <strong>Key Insights:</strong> Optimization techniques can provide 2-3x performance improvements,
              making real-time volume rendering feasible on modern GPUs.
            </div>
          </div>
        </section>

        {/* Conclusion */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-6">Conclusion</h2>
          <p className="text-lg mb-6">
            Ray marching represents one of the most computationally intensive rendering techniques,
            requiring careful optimization to achieve real-time performance. Success depends on
            understanding GPU architecture characteristics, implementing efficient algorithms,
            and applying targeted optimization strategies.
          </p>

          <p className="mb-6">
            Modern GPUs can achieve excellent ray marching performance when properly optimized,
            enabling real-time volume rendering for medical imaging, scientific visualization,
            and interactive applications. The key is balancing visual quality with computational
            efficiency through techniques like early termination, adaptive sampling, and
            architecture-specific optimizations.
          </p>

          <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-xl p-6 border border-border"
            <h3 className="text-xl font-semibold mb-4">Key Takeaways</h3>
            <ul className="space-y-2"
              <li className="flex items-start gap-2"
                <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0" />
                <span>Early ray termination provides the most significant performance gains</span>
              </li>
              <li className="flex items-start gap-2"
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                <span>GPU memory bandwidth is often the primary bottleneck</span>
              </li>
              <li className="flex items-start gap-2"
                <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 flex-shrink-0" />
                <span>Architecture-specific optimizations can provide 2-3x improvements</span>
              </li>
              <li className="flex items-start gap-2"
                <div className="w-2 h-2 bg-orange-400 rounded-full mt-2 flex-shrink-0" />
                <span>Experience ray marching performance with our <Link href="/gpu-test" className="text-blue-400 hover:text-blue-300">volume rendering benchmark</Link></span>
              </li>
            </ul>
          </div>
        </section>

        {/* Related Articles */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-8">Related Articles</h2>
          <div className="grid md:grid-cols-2 gap-6"
            <Link
              href="/blog/webgl-vs-webgpu-performance"
              className="bg-card rounded-xl p-6 border border-border hover:border-blue-500/50 transition-colors group"
            >
              <h3 className="text-xl font-semibold mb-3 group-hover:text-blue-400">WebGL vs WebGPU: Performance Comparison</h3>
              <p className="text-muted-foreground mb-4">Explore the differences between WebGL and WebGPU performance characteristics and benchmarking methodologies.</p>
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