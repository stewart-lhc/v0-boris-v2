import type { Metadata } from "next"
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'
import { Footer } from "@/components/footer"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Cpu, Zap, Monitor, Settings, AlertCircle } from "lucide-react"
import { Link } from "@/navigation"
import { Button } from "@/components/ui/button"
import { ContentAdBanner } from "@/components/ads"

// Hardcoded English content - no i18n for glossary page
const glossaryContent = {
  pageTitle: "GPU Performance Glossary",
  pageDescription: "Comprehensive glossary of GPU benchmarking, volume rendering, and 3D graphics terminology. Learn technical terms and concepts related to Volume Shader BM and computer graphics.",
  relatedTerms: "Related Terms",
  startBenchmark: "Start Benchmark",
  learnMore: "Learn More",
  categories: {
    coreconcepts: {
      title: "Core Concepts",
      description: "Fundamental concepts behind Volume Shader BM and volume rendering technology"
    },
    performancemetrics: {
      title: "Performance Metrics",
      description: "Key measurements and indicators used to evaluate GPU performance"
    },
    technicalterms: {
      title: "Technical Terms",
      description: "Technical terminology and rendering pipeline concepts"
    },
    hardwareconcepts: {
      title: "Hardware Concepts",
      description: "Hardware components and GPU architecture concepts"
    },
    devicetypes: {
      title: "Device Types",
      description: "Different types of graphics hardware and their characteristics"
    }
  },
  terms: {
    coreconcepts: {
      volumeShaderBM: {
        term: "Volume Shader BM",
        definition: "Benchmark tool that uses WebGL volume ray marching to measure GPU performance through real-time 3D fractal rendering.",
        related: ["Ray Marching", "WebGL", "Benchmark"]
      },
      volumeRayMarching: {
        term: "Volume Ray Marching",
        definition: "3D rendering technique that traces rays through mathematical space to render volumetric objects, commonly used for medical imaging and fractal generation.",
        related: ["3D Rendering", "Fractals", "GPU Computing"]
      },
      mandelbulbFractal: {
        term: "Mandelbulb Fractal",
        definition: "Complex 3D mathematical object created through iterative calculations, serving as an ideal test case for GPU parallel processing capabilities.",
        related: ["Fractals", "Mathematical Rendering", "GPU Stress Test"]
      }
    },
    performancemetrics: {
      fps: {
        term: "FPS (Frames Per Second)",
        definition: "Measurement of how many frames your GPU can render per second. Higher FPS indicates better performance, with 60+ FPS considered smooth for real-time rendering.",
        related: ["Frame Time", "GPU Utilization", "Performance"]
      },
      frameTime: {
        term: "Frame Time",
        definition: "Time taken to render a single frame, measured in milliseconds. Lower frame times (under 16.6ms) are needed for 60 FPS smooth performance.",
        related: ["FPS", "Render Pipeline", "Performance Bottleneck"]
      },
      gpuUtilization: {
        term: "GPU Utilization",
        definition: "Percentage of GPU processing power being used during the benchmark. High utilization indicates the test is effectively stressing the graphics card.",
        related: ["Performance Monitoring", "Hardware Efficiency", "Benchmark Accuracy"]
      },
      stabilityScore: {
        term: "Stability Score",
        definition: "Metric indicating performance consistency across multiple test runs. Higher stability means more reliable and predictable GPU performance.",
        related: ["Performance Consistency", "Benchmark Reliability", "Thermal Throttling"]
      }
    },
    technicalterms: {
      webgl: {
        term: "WebGL (Web Graphics Library)",
        definition: "JavaScript API for rendering 3D graphics in browsers without plugins. Volume Shader BM uses WebGL 2.0 for advanced GPU testing.",
        related: ["WebGPU", "Browser Graphics", "Hardware Acceleration"]
      },
      fragmentShader: {
        term: "Fragment Shader",
        definition: "GPU program that calculates the color of individual pixels in a 3D scene. Volume Shader BM stresses fragment shaders with complex calculations.",
        related: ["Vertex Shader", "GPU Pipeline", "Parallel Computing"]
      },
      kernelIterations: {
        term: "Kernel Iterations",
        definition: "Number of calculation loops performed per pixel. Higher iterations create more detailed fractals but require more GPU processing power.",
        related: ["Render Quality", "Performance Settings", "GPU Load"]
      },
      stepSize: {
        term: "Step Size",
        definition: "Distance increment used in ray marching calculations. Smaller steps create more accurate renders but significantly impact performance.",
        related: ["Ray Marching", "Render Precision", "Performance Trade-off"]
      },
      resolutionScale: {
        term: "Resolution Scale",
        definition: "Multiplier for render resolution relative to screen size. Lower scales improve performance but reduce visual quality.",
        related: ["Render Resolution", "Performance Optimization", "Visual Quality"]
      }
    },
    hardwareconcepts: {
      gpu: {
        term: "GPU (Graphics Processing Unit)",
        definition: "Specialized processor designed for parallel graphics calculations. Modern GPUs excel at the simultaneous computations needed for 3D rendering.",
        related: ["Parallel Computing", "Graphics Card", "Hardware Acceleration"]
      },
      vram: {
        term: "VRAM (Video RAM)",
        definition: "Memory dedicated to graphics operations. Sufficient VRAM is needed for high-resolution volume rendering and complex fractals.",
        related: ["Memory Bandwidth", "Texture Memory", "GPU Architecture"]
      },
      shaderCores: {
        term: "Shader Cores",
        definition: "Processing units within GPU that execute shader programs. More cores generally mean better parallel processing performance.",
        related: ["GPU Architecture", "Parallel Processing", "Compute Units"]
      },
      thermalThrottling: {
        term: "Thermal Throttling",
        definition: "Automatic reduction of GPU performance when temperatures get too high, protecting hardware but potentially affecting benchmark results.",
        related: ["Temperature Management", "Performance Degradation", "Cooling Systems"]
      }
    },
    devicetypes: {
      desktopGpu: {
        term: "Desktop GPU",
        definition: "Graphics card designed for desktop computers, typically offering higher performance and better cooling than mobile alternatives.",
        related: ["Workstation GPU", "Gaming Graphics", "Professional Rendering"]
      },
      mobileGpu: {
        term: "Mobile GPU",
        definition: "Graphics processor designed for laptops and mobile devices, optimized for power efficiency rather than maximum performance.",
        related: ["Integrated Graphics", "Power Efficiency", "Mobile Computing"]
      },
      integratedGraphics: {
        term: "Integrated Graphics",
        definition: "GPU built into the main processor (CPU). Generally lower performance but power-efficient, common in budget systems.",
        related: ["APU", "System-on-Chip", "Entry-level Graphics"]
      }
    }
  },
  additionalResources: {
    title: "Continue Learning",
    gpuTest: {
      title: "GPU Benchmark Test",
      description: "Test your graphics card with real-time volume rendering",
      cta: "Run Test"
    },
    howToUse: {
      title: "How to Use Guide",
      description: "Complete tutorial for getting started with Volume Shader BM",
      cta: "View Guide"
    },
    devices: {
      title: "GPU Rankings",
      description: "Compare performance across different graphics cards",
      cta: "View Rankings"
    }
  }
}

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const canonical = buildCanonicalUrl(locale as Locale, '/glossary')
  const languages = buildHreflangMap('/glossary')

  return {
    title: glossaryContent.pageTitle,
    description: glossaryContent.pageDescription,
    keywords: [
      "volume shader terms",
      "GPU benchmarking glossary",
      "WebGL terminology",
      "3D rendering dictionary",
      "computer graphics concepts"
    ],
    openGraph: {
      title: glossaryContent.pageTitle,
      description: glossaryContent.pageDescription,
      url: canonical,
      type: "website",
      images: [
        {
          url: "/android-chrome-512x512.png",
          width: 512,
          height: 512,
          alt: "GPU Performance Glossary",
          type: "image/png",
        }
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: glossaryContent.pageTitle,
      description: glossaryContent.pageDescription,
      images: ["/android-chrome-512x512.png"],
    },
    alternates: {
      canonical,
      languages,
    }
  }
}

export default async function GlossaryPage({ params: { locale } }: { params: { locale: string } }) {
  const categoryIcons: Record<string, React.ReactNode> = {
    coreconcepts: <BookOpen className="w-5 h-5" />,
    performancemetrics: <Zap className="w-5 h-5" />,
    technicalterms: <Settings className="w-5 h-5" />,
    hardwareconcepts: <Cpu className="w-5 h-5" />,
    devicetypes: <Monitor className="w-5 h-5" />
  }

  type CategoryKey = keyof typeof glossaryContent.terms
  type TermData = { term: string; definition: string; related: string[] }

  const glossaryCategories: Array<{ key: CategoryKey; terms: string[] }> = [
    {
      key: 'coreconcepts',
      terms: ['volumeShaderBM', 'volumeRayMarching', 'mandelbulbFractal']
    },
    {
      key: 'performancemetrics',
      terms: ['fps', 'frameTime', 'gpuUtilization', 'stabilityScore']
    },
    {
      key: 'technicalterms',
      terms: ['webgl', 'fragmentShader', 'kernelIterations', 'stepSize', 'resolutionScale']
    },
    {
      key: 'hardwareconcepts',
      terms: ['gpu', 'vram', 'shaderCores', 'thermalThrottling']
    },
    {
      key: 'devicetypes',
      terms: ['desktopGpu', 'mobileGpu', 'integratedGraphics']
    }
  ]

  return (
    <>
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-12">

          {/* Hero Section */}
          <div className="max-w-4xl mx-auto text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-6">
              <BookOpen className="w-12 h-12 text-primary" />
              <h1 className="text-4xl md:text-5xl font-bold">
                <span className="gradient-text">{glossaryContent.pageTitle}</span>
              </h1>
            </div>
            <p className="text-xl text-muted-foreground mb-8">
              {glossaryContent.pageDescription}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/gpu-test" title="Start GPU Benchmark Test">
                <Button size="lg" className="text-lg px-8">
                  {glossaryContent.startBenchmark}
                </Button>
              </Link>
              <Link href="/how-to-use" title="Learn How to Use Volume Shader">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  {glossaryContent.learnMore}
                </Button>
              </Link>
            </div>
          </div>

          {/* Glossary Categories */}
          <div className="max-w-6xl mx-auto space-y-12">
            {glossaryCategories.map((category, categoryIndex) => {
              const categoryData = glossaryContent.categories[category.key]
              const termsData = glossaryContent.terms[category.key]

              return (
                <div key={categoryIndex}>
                <section>
                  <div className="flex items-center gap-3 mb-8">
                    <div className="p-3 bg-primary/10 rounded-lg text-primary">
                      {categoryIcons[category.key]}
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold">{categoryData.title}</h2>
                      <p className="text-muted-foreground">
                        {categoryData.description}
                      </p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {category.terms.map((termKey, termIndex) => {
                      const termData = (termsData as Record<string, TermData>)[termKey]
                      if (!termData) return null
                      return (
                        <Card key={termIndex} className="p-6 hover:shadow-lg transition-shadow">
                          <div className="space-y-4">
                            <div>
                              <h3 className="text-xl font-semibold mb-2">{termData.term}</h3>
                              <p className="text-muted-foreground leading-relaxed">
                                {termData.definition}
                              </p>
                            </div>

                            {termData.related.length > 0 && (
                              <div className="pt-4 border-t">
                                <p className="text-sm font-medium mb-2 flex items-center gap-2">
                                  <AlertCircle className="w-4 h-4" />
                                  {glossaryContent.relatedTerms}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  {termData.related.map((relatedTerm: string, index: number) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                      {relatedTerm}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </Card>
                      )
                    })}
                  </div>
                </section>

                {/* 广告位 1 - Performance Metrics 后 */}
                {categoryIndex === 1 && <ContentAdBanner />}

                {/* 广告位 2 - Hardware Concepts 后 */}
                {categoryIndex === 3 && <ContentAdBanner />}
                </div>
              )
            })}
          </div>

          {/* Additional Resources */}
          <section className="max-w-4xl mx-auto mt-20">
            <div className="bg-gradient-to-br from-primary/10 to-transparent rounded-lg p-8">
              <h2 className="text-3xl font-bold mb-6 text-center">{glossaryContent.additionalResources.title}</h2>

              <div className="grid md:grid-cols-3 gap-6">
                <Card className="p-6 text-center">
                  <Monitor className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">{glossaryContent.additionalResources.gpuTest.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {glossaryContent.additionalResources.gpuTest.description}
                  </p>
                  <Link href="/gpu-test" title="Start GPU Test">
                    <Button variant="outline" size="sm">
                      {glossaryContent.additionalResources.gpuTest.cta}
                    </Button>
                  </Link>
                </Card>

                <Card className="p-6 text-center">
                  <BookOpen className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">{glossaryContent.additionalResources.howToUse.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {glossaryContent.additionalResources.howToUse.description}
                  </p>
                  <Link href="/how-to-use" title="How to Use Guide">
                    <Button variant="outline" size="sm">
                      {glossaryContent.additionalResources.howToUse.cta}
                    </Button>
                  </Link>
                </Card>

                <Card className="p-6 text-center">
                  <Cpu className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">{glossaryContent.additionalResources.devices.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {glossaryContent.additionalResources.devices.description}
                  </p>
                  <Link href="/devices" title="GPU Performance Results">
                    <Button variant="outline" size="sm">
                      {glossaryContent.additionalResources.devices.cta}
                    </Button>
                  </Link>
                </Card>
              </div>
            </div>
          </section>

        </div>
      </main>

      <Footer />
    </>
  )
}
