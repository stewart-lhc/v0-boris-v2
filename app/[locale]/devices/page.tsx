import type { Metadata } from "next"
import { getTranslations } from 'next-intl/server'
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'
import { Footer } from "@/components/footer"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Cpu, Smartphone, Trophy, Zap, TrendingUp } from "lucide-react"
import { Link } from "@/navigation"
import { Button } from "@/components/ui/button"
import { ContentAdBanner, ContentAdBannerAlt } from "@/components/ads"

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'devices' })

  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const canonical = buildCanonicalUrl(locale as Locale, '/devices')
  const languages = buildHreflangMap('/devices')

  return {
    title: t('pageTitle'),
    description: t('pageDescription'),
    keywords: [
      "volume shader",
      "volume shader rtx",
      "volume shader mobile"
    ],
    openGraph: {
      title: t('pageTitle'),
      description: t('pageDescription'),
      url: canonical,
      type: "website",
      images: [
        {
          url: "/android-chrome-512x512.png",
          width: 512,
          height: 512,
          alt: "GPU Benchmark Results",
          type: "image/png",
        }
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t('pageTitle'),
      description: t('pageDescription'),
      images: ["/android-chrome-512x512.png"],
    },
    alternates: {
      canonical,
      languages,
    }
  }
}

// Performance tier badge component
function PerformanceBadge({ tier, label }: { tier: string; label: string }) {
  const colors = {
    'Ultra': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    'High': 'bg-green-500/10 text-green-500 border-green-500/20',
    'Medium': 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    'Low': 'bg-orange-500/10 text-orange-500 border-orange-500/20'
  }
  return (
    <Badge className={`${colors[tier as keyof typeof colors]} border`}>
      {label}
    </Badge>
  )
}

// Helper function to get preset translation key
function getPresetKey(preset: string): string {
  const presetMap: Record<string, string> = {
    'Ultra Low': 'ultraLow',
    'Low': 'low',
    'Balanced': 'balanced',
    'High': 'high',
    'Very High': 'veryHigh',
    'Extreme': 'extreme',
    'Insane': 'insane'
  }
  if (presetMap[preset]) {
    return presetMap[preset]
  }
  const parts = preset.trim().split(/[^a-zA-Z0-9]+/).filter(Boolean)
  return parts
    .map((part, index) => {
      const lower = part.toLowerCase()
      if (index === 0) {
        return lower
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join('')
}

// Helper function to get tier translation key
function getTierKey(tier: string): string {
  return tier.toLowerCase()
}

export default async function DevicesPage({ params: { locale } }: { params: { locale: string } }) {
  const t = await getTranslations({ locale, namespace: 'devices' })

  // Desktop GPU Data - Updated Dec 2024 with RTX 50 series and Extreme/Insane presets
  const desktopGPUs = [
    // RTX 50 Series (NEW - Jan 2025)
    { name: "NVIDIA RTX 5090", preset: "Insane", fps: 185, tier: "Ultra", price: "$$$", isNew: true },
    { name: "NVIDIA RTX 5080", preset: "Extreme", fps: 165, tier: "Ultra", price: "$$$", isNew: true },
    { name: "NVIDIA RTX 5070 Ti", preset: "Extreme", fps: 142, tier: "Ultra", price: "$$", isNew: true },
    { name: "NVIDIA RTX 5070", preset: "Very High", fps: 125, tier: "High", price: "$$", isNew: true },
    // RTX 40 Series
    { name: "NVIDIA RTX 4090", preset: "Extreme", fps: 165, tier: "Ultra", price: "$$$" },
    { name: "NVIDIA RTX 4080 Super", preset: "Extreme", fps: 148, tier: "Ultra", price: "$$$" },
    { name: "NVIDIA RTX 4080", preset: "Very High", fps: 142, tier: "Ultra", price: "$$$" },
    { name: "NVIDIA RTX 4070 Ti Super", preset: "Very High", fps: 128, tier: "High", price: "$$" },
    { name: "NVIDIA RTX 4070 Ti", preset: "Very High", fps: 118, tier: "High", price: "$$" },
    { name: "NVIDIA RTX 4070 Super", preset: "High", fps: 105, tier: "High", price: "$$" },
    { name: "NVIDIA RTX 4070", preset: "High", fps: 95, tier: "High", price: "$$" },
    { name: "NVIDIA RTX 4060 Ti", preset: "Balanced", fps: 72, tier: "High", price: "$$" },
    // RTX 30 Series
    { name: "NVIDIA RTX 3090 Ti", preset: "Extreme", fps: 145, tier: "Ultra", price: "$$$" },
    { name: "NVIDIA RTX 3090", preset: "Very High", fps: 138, tier: "Ultra", price: "$$$" },
    { name: "NVIDIA RTX 3080 Ti", preset: "Very High", fps: 125, tier: "High", price: "$$" },
    { name: "NVIDIA RTX 3080", preset: "High", fps: 112, tier: "High", price: "$$" },
    { name: "NVIDIA RTX 3070", preset: "High", fps: 88, tier: "High", price: "$$" },
    { name: "NVIDIA RTX 3060 Ti", preset: "Balanced", fps: 68, tier: "Medium", price: "$" },
    { name: "NVIDIA GTX 1660 Ti", preset: "Balanced", fps: 42, tier: "Medium", price: "$" },
    // AMD RX 9000 Series (NEW - Jan 2025)
    { name: "AMD RX 9070 XT", preset: "Very High", fps: 138, tier: "High", price: "$$", isNew: true },
    { name: "AMD RX 9070", preset: "High", fps: 115, tier: "High", price: "$$", isNew: true },
    // AMD RX 7000 Series
    { name: "AMD RX 7900 XTX", preset: "Extreme", fps: 155, tier: "Ultra", price: "$$$" },
    { name: "AMD RX 7900 XT", preset: "Very High", fps: 125, tier: "High", price: "$$" },
    { name: "AMD RX 7900 GRE", preset: "High", fps: 108, tier: "High", price: "$$" },
    { name: "AMD RX 7800 XT", preset: "High", fps: 98, tier: "High", price: "$$" },
    { name: "AMD RX 7700 XT", preset: "High", fps: 85, tier: "High", price: "$" },
    { name: "AMD RX 6800 XT", preset: "High", fps: 105, tier: "High", price: "$$" },
    { name: "AMD RX 6700 XT", preset: "Balanced", fps: 76, tier: "Medium", price: "$" },
    // Intel Arc
    { name: "Intel Arc B580", preset: "Balanced", fps: 72, tier: "Medium", price: "$", isNew: true },
    { name: "Intel Arc A770", preset: "Balanced", fps: 64, tier: "Medium", price: "$" },
    { name: "Intel Arc A750", preset: "Low", fps: 52, tier: "Medium", price: "$" },
    // Apple Silicon
    { name: "Apple M3 Ultra", preset: "Extreme", fps: 125, tier: "Ultra", price: "$$$" },
    { name: "Apple M3 Max", preset: "Very High", fps: 95, tier: "High", price: "$$$" },
    { name: "Apple M3 Pro", preset: "High", fps: 68, tier: "High", price: "$$" },
    { name: "Apple M2 Ultra", preset: "Very High", fps: 105, tier: "High", price: "$$$" },
  ]

  // Mobile GPU Data - Updated Jan 2025 with Snapdragon 8 Elite
  const mobileGPUs = [
    // Latest Flagship (2024-2025)
    { name: "Snapdragon 8 Elite (Adreno 830)", preset: "Balanced", fps: 58, tier: "High", isNew: true },
    { name: "Snapdragon 8 Gen 3 (Adreno 750)", preset: "Low", fps: 45, tier: "High" },
    { name: "Snapdragon 8 Gen 2 (Adreno 740)", preset: "Low", fps: 38, tier: "Medium" },
    { name: "MediaTek Dimensity 9400", preset: "Balanced", fps: 52, tier: "High", isNew: true },
    { name: "MediaTek Dimensity 9300", preset: "Low", fps: 42, tier: "High" },
    { name: "MediaTek Dimensity 9200", preset: "Low", fps: 36, tier: "Medium" },
    // Apple Silicon
    { name: "Apple A18 Pro", preset: "High", fps: 65, tier: "High", isNew: true },
    { name: "Apple A18", preset: "Balanced", fps: 55, tier: "High", isNew: true },
    { name: "Apple A17 Pro", preset: "Balanced", fps: 52, tier: "High" },
    { name: "Apple A16 Bionic", preset: "Low", fps: 44, tier: "High" },
    { name: "Apple M4 (iPad Pro)", preset: "High", fps: 72, tier: "High", isNew: true },
    { name: "Apple M2 (iPad Pro)", preset: "Balanced", fps: 58, tier: "High" },
    // Samsung Exynos
    { name: "Exynos 2500", preset: "Balanced", fps: 48, tier: "High", isNew: true },
    { name: "Exynos 2400", preset: "Low", fps: 35, tier: "Medium" },
    // Previous Generation
    { name: "Snapdragon 8+ Gen 1", preset: "Ultra Low", fps: 32, tier: "Medium" },
    { name: "Mali-G715 (Dimensity 8300)", preset: "Ultra Low", fps: 28, tier: "Medium" },
    { name: "Mali-G710 (Dimensity 8000)", preset: "Ultra Low", fps: 24, tier: "Low" },
  ]

  return (
    <>
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-12">

          {/* Hero Section */}
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="gradient-text">{t('pageTitle')}</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              {t('pageDescription')}
            </p>
          </div>

          {/* Performance Tiers */}
          <section className="mb-20">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold mb-8 text-center">{t('performanceTiers.title')}</h2>
              <div className="grid md:grid-cols-4 gap-4">
                <Card className="p-6 border-purple-500/20 bg-purple-500/5">
                  <div className="flex items-center gap-3 mb-3">
                    <Trophy className="w-6 h-6 text-purple-500" />
                    <PerformanceBadge tier="Ultra" label={t('tiers.ultra')} />
                  </div>
                  <h3 className="font-semibold mb-2">{t('performanceTiers.ultra.title')}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{t('performanceTiers.ultra.fps')}</p>
                  <p className="text-xs text-muted-foreground">{t('performanceTiers.ultra.examples')}</p>
                </Card>

                <Card className="p-6 border-green-500/20 bg-green-500/5">
                  <div className="flex items-center gap-3 mb-3">
                    <Zap className="w-6 h-6 text-green-500" />
                    <PerformanceBadge tier="High" label={t('tiers.high')} />
                  </div>
                  <h3 className="font-semibold mb-2">{t('performanceTiers.high.title')}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{t('performanceTiers.high.fps')}</p>
                  <p className="text-xs text-muted-foreground">{t('performanceTiers.high.examples')}</p>
                </Card>

                <Card className="p-6 border-yellow-500/20 bg-yellow-500/5">
                  <div className="flex items-center gap-3 mb-3">
                    <TrendingUp className="w-6 h-6 text-yellow-500" />
                    <PerformanceBadge tier="Medium" label={t('tiers.medium')} />
                  </div>
                  <h3 className="font-semibold mb-2">{t('performanceTiers.medium.title')}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{t('performanceTiers.medium.fps')}</p>
                  <p className="text-xs text-muted-foreground">{t('performanceTiers.medium.examples')}</p>
                </Card>

                <Card className="p-6 border-orange-500/20 bg-orange-500/5">
                  <div className="flex items-center gap-3 mb-3">
                    <Cpu className="w-6 h-6 text-orange-500" />
                    <PerformanceBadge tier="Low" label={t('tiers.low')} />
                  </div>
                  <h3 className="font-semibold mb-2">{t('performanceTiers.low.title')}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{t('performanceTiers.low.fps')}</p>
                  <p className="text-xs text-muted-foreground">{t('performanceTiers.low.examples')}</p>
                </Card>
              </div>
            </div>
          </section>

          {/* Desktop GPUs */}
          <section className="mb-20">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center gap-3 mb-8">
                <Cpu className="w-8 h-8 text-primary" />
                <h2 className="text-3xl font-bold">{t('desktopGPUs.title')}</h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">{t('desktopGPUs.table.gpuModel')}</th>
                      <th className="text-left py-3 px-4">{t('desktopGPUs.table.recommendedPreset')}</th>
                      <th className="text-center py-3 px-4">{t('desktopGPUs.table.avgFps')}</th>
                      <th className="text-center py-3 px-4">{t('desktopGPUs.table.tier')}</th>
                      <th className="text-center py-3 px-4">{t('desktopGPUs.table.price')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {desktopGPUs.map((gpu, index) => (
                      <tr key={index} className="border-b hover:bg-muted/30 transition-colors">
                        <td className="py-3 px-4 font-medium">
                          <span className="flex items-center gap-2">
                            {gpu.name}
                            {gpu.isNew && (
                              <Badge className="bg-gradient-to-r from-emerald-400 to-green-500 text-black text-[10px] px-1.5 py-0">
                                {t('newBadge')}
                              </Badge>
                            )}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`${
                            gpu.preset === 'Insane' ? 'text-red-500 font-semibold' :
                            gpu.preset === 'Extreme' ? 'text-purple-500 font-semibold' :
                            'text-muted-foreground'
                          }`}>
                            {t(`presets.${getPresetKey(gpu.preset)}`)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold">{gpu.fps}</td>
                        <td className="py-3 px-4 text-center">
                          <PerformanceBadge tier={gpu.tier} label={t(`tiers.${getTierKey(gpu.tier)}`)} />
                        </td>
                        <td className="py-3 px-4 text-center text-muted-foreground">{gpu.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <strong>Note:</strong> {t('desktopGPUs.note')}
                </p>
              </div>

              {/* External GPU Resources */}
              <Card className="p-6 mt-6 bg-gradient-to-br from-green-500/5 to-transparent">
                <h3 className="text-xl font-semibold mb-4">{t('gpuResources.title')}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {t('gpuResources.description')}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <a
                    href="https://www.nvidia.com/en-us/geforce/graphics-cards/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-green-500/10 hover:bg-green-500/20 rounded-lg transition-colors border border-green-500/20"
                  >
                    <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">N</span>
                    </div>
                    <div>
                      <p className="font-semibold text-green-700 text-sm">{t('gpuResources.nvidiaGeforce')}</p>
                      <p className="text-xs text-green-600">{t('gpuResources.nvidiaGeforceDesc')}</p>
                    </div>
                  </a>
                  <a
                    href="https://www.amd.com/en/gaming/graphics"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors border border-red-500/20"
                  >
                    <div className="w-8 h-8 bg-red-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">A</span>
                    </div>
                    <div>
                      <p className="font-semibold text-red-700 text-sm">{t('gpuResources.amdRadeon')}</p>
                      <p className="text-xs text-red-600">{t('gpuResources.amdRadeonDesc')}</p>
                    </div>
                  </a>
                  <a
                    href="https://www.intel.com/content/www/us/en/products/processors/graphics.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg transition-colors border border-blue-500/20"
                  >
                    <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">I</span>
                    </div>
                    <div>
                      <p className="font-semibold text-blue-700 text-sm">{t('gpuResources.intelArc')}</p>
                      <p className="text-xs text-blue-600">{t('gpuResources.intelArcDesc')}</p>
                    </div>
                  </a>
                  <a
                    href="https://www.techpowerup.com/gpu-specs/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-purple-500/10 hover:bg-purple-500/20 rounded-lg transition-colors border border-purple-500/20"
                  >
                    <div className="w-8 h-8 bg-purple-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">TP</span>
                    </div>
                    <div>
                      <p className="font-semibold text-purple-700 text-sm">{t('gpuResources.techPowerUp')}</p>
                      <p className="text-xs text-purple-600">{t('gpuResources.techPowerUpDesc')}</p>
                    </div>
                  </a>
                </div>
              </Card>
            </div>
          </section>

          {/* 广告位 1 - Desktop GPUs 后 */}
          <ContentAdBanner />

          {/* Mobile GPUs */}
          <section className="mb-20 bg-muted/30 py-16 -mx-4 px-4">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center gap-3 mb-8">
                <Smartphone className="w-8 h-8 text-primary" />
                <h2 className="text-3xl font-bold">{t('mobileGPUs.title')}</h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">{t('mobileGPUs.table.mobileGpu')}</th>
                      <th className="text-left py-3 px-4">{t('mobileGPUs.table.recommendedPreset')}</th>
                      <th className="text-center py-3 px-4">{t('mobileGPUs.table.avgFps')}</th>
                      <th className="text-center py-3 px-4">{t('mobileGPUs.table.tier')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mobileGPUs.map((gpu, index) => (
                      <tr key={index} className="border-b hover:bg-background/50 transition-colors">
                        <td className="py-3 px-4 font-medium">
                          <span className="flex items-center gap-2">
                            {gpu.name}
                            {gpu.isNew && (
                              <Badge className="bg-gradient-to-r from-emerald-400 to-green-500 text-black text-[10px] px-1.5 py-0">
                                {t('newBadge')}
                              </Badge>
                            )}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`${
                            gpu.preset === 'High' ? 'text-green-500 font-semibold' :
                            gpu.preset === 'Balanced' ? 'text-blue-500 font-semibold' :
                            'text-muted-foreground'
                          }`}>
                            {t(`presets.${getPresetKey(gpu.preset)}`)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold">{gpu.fps}</td>
                        <td className="py-3 px-4 text-center">
                          <PerformanceBadge tier={gpu.tier} label={t(`tiers.${getTierKey(gpu.tier)}`)} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 p-4 bg-background rounded-lg">
                <p className="text-sm text-muted-foreground mb-3">
                  <strong>{t('mobileGPUs.testingNotes.title')}</strong>
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {[0, 1, 2, 3].map((index) => (
                    <li key={index}>• {t(`mobileGPUs.testingNotes.items.${index}`)}</li>
                  ))}
                </ul>
              </div>

              {/* External Mobile GPU Resources */}
              <Card className="p-6 mt-6 bg-gradient-to-br from-orange-500/5 to-transparent">
                <h3 className="text-xl font-semibold mb-4">{t('mobileGpuResources.title')}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {t('mobileGpuResources.description')}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <a
                    href="https://www.qualcomm.com/processors"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors border border-red-500/20"
                  >
                    <div className="w-8 h-8 bg-red-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">Q</span>
                    </div>
                    <div>
                      <p className="font-semibold text-red-700 text-sm">{t('mobileGpuResources.snapdragon')}</p>
                      <p className="text-xs text-red-600">{t('mobileGpuResources.snapdragonDesc')}</p>
                    </div>
                  </a>
                  <a
                    href="https://www.mediatek.com/products/smartphones"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-yellow-500/10 hover:bg-yellow-500/20 rounded-lg transition-colors border border-yellow-500/20"
                  >
                    <div className="w-8 h-8 bg-yellow-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">M</span>
                    </div>
                    <div>
                      <p className="font-semibold text-yellow-700 text-sm">{t('mobileGpuResources.mediatek')}</p>
                      <p className="text-xs text-yellow-600">{t('mobileGpuResources.mediatekDesc')}</p>
                    </div>
                  </a>
                  <a
                    href="https://developer.apple.com/metal/Metal-Feature-Set-Tables.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg transition-colors border border-blue-500/20"
                  >
                    <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">A</span>
                    </div>
                    <div>
                      <p className="font-semibold text-blue-700 text-sm">{t('mobileGpuResources.appleGpus')}</p>
                      <p className="text-xs text-blue-600">{t('mobileGpuResources.appleGpusDesc')}</p>
                    </div>
                  </a>
                  <a
                    href="https://www.notebookcheck.net/Mobile-Graphics-Cards-Benchmark-List.138637.0.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 bg-green-500/10 hover:bg-green-500/20 rounded-lg transition-colors border border-green-500/20"
                  >
                    <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center">
                      <span className="text-white font-bold text-xs">NB</span>
                    </div>
                    <div>
                      <p className="font-semibold text-green-700 text-sm">{t('mobileGpuResources.notebookCheck')}</p>
                      <p className="text-xs text-green-600">{t('mobileGpuResources.notebookCheckDesc')}</p>
                    </div>
                  </a>
                </div>
              </Card>
            </div>
          </section>

          {/* 广告位 2 - Mobile GPUs 后 */}
          <ContentAdBannerAlt />

          {/* Recommended Settings */}
          <section className="mb-20">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">{t('recommendedSettings.title')}</h2>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Ultra Performance */}
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4">{t('recommendedSettings.ultraPerformance.title')}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{t('recommendedSettings.ultraPerformance.examples')}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.preset')}</span>
                      <span className="font-semibold">{t('recommendedSettings.ultraPerformance.presetValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.kernelIterations')}</span>
                      <span className="font-semibold">{t('recommendedSettings.ultraPerformance.kernelIterationsValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.stepSize')}</span>
                      <span className="font-semibold">{t('recommendedSettings.ultraPerformance.stepSizeValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.resolutionScale')}</span>
                      <span className="font-semibold">{t('recommendedSettings.ultraPerformance.resolutionScaleValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.expectedFps')}</span>
                      <span className="font-semibold text-green-500">{t('recommendedSettings.ultraPerformance.expectedFpsValue')}</span>
                    </div>
                  </div>
                </Card>

                {/* High Performance */}
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4">{t('recommendedSettings.highPerformance.title')}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{t('recommendedSettings.highPerformance.examples')}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.preset')}</span>
                      <span className="font-semibold">{t('recommendedSettings.highPerformance.presetValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.kernelIterations')}</span>
                      <span className="font-semibold">{t('recommendedSettings.highPerformance.kernelIterationsValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.stepSize')}</span>
                      <span className="font-semibold">{t('recommendedSettings.highPerformance.stepSizeValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.resolutionScale')}</span>
                      <span className="font-semibold">{t('recommendedSettings.highPerformance.resolutionScaleValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.expectedFps')}</span>
                      <span className="font-semibold text-green-500">{t('recommendedSettings.highPerformance.expectedFpsValue')}</span>
                    </div>
                  </div>
                </Card>

                {/* Medium Performance */}
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4">{t('recommendedSettings.mediumPerformance.title')}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{t('recommendedSettings.mediumPerformance.examples')}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.preset')}</span>
                      <span className="font-semibold">{t('recommendedSettings.mediumPerformance.presetValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.kernelIterations')}</span>
                      <span className="font-semibold">{t('recommendedSettings.mediumPerformance.kernelIterationsValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.stepSize')}</span>
                      <span className="font-semibold">{t('recommendedSettings.mediumPerformance.stepSizeValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.resolutionScale')}</span>
                      <span className="font-semibold">{t('recommendedSettings.mediumPerformance.resolutionScaleValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.expectedFps')}</span>
                      <span className="font-semibold text-yellow-500">{t('recommendedSettings.mediumPerformance.expectedFpsValue')}</span>
                    </div>
                  </div>
                </Card>

                {/* Mobile */}
                <Card className="p-6">
                  <h3 className="text-xl font-semibold mb-4">{t('recommendedSettings.mobile.title')}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{t('recommendedSettings.mobile.examples')}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.preset')}</span>
                      <span className="font-semibold">{t('recommendedSettings.mobile.presetValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.kernelIterations')}</span>
                      <span className="font-semibold">{t('recommendedSettings.mobile.kernelIterationsValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.stepSize')}</span>
                      <span className="font-semibold">{t('recommendedSettings.mobile.stepSizeValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.resolutionScale')}</span>
                      <span className="font-semibold">{t('recommendedSettings.mobile.resolutionScaleValue')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('recommendedSettings.ultraPerformance.expectedFps')}</span>
                      <span className="font-semibold text-yellow-500">{t('recommendedSettings.mobile.expectedFpsValue')}</span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </section>

          {/* Comparison Tips */}
          <section className="mb-20">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-8">{t('comparisonGuidelines.title')}</h2>

              <Card className="p-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">{t('comparisonGuidelines.accurate.title')}</h3>
                    <ul className="space-y-2 text-sm">
                      {[0, 1, 2, 3, 4].map((index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-green-500">✓</span>
                          <span>{t(`comparisonGuidelines.accurate.items.${index}`)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4">{t('comparisonGuidelines.avoid.title')}</h3>
                    <ul className="space-y-2 text-sm">
                      {[0, 1, 2, 3, 4].map((index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-red-500">✗</span>
                          <span>{t(`comparisonGuidelines.avoid.items.${index}`)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            </div>
          </section>

          {/* CTA Section */}
          <section className="max-w-4xl mx-auto text-center">
            <Card className="p-12 bg-gradient-to-br from-primary/10 to-transparent">
              <h2 className="text-3xl font-bold mb-4">{t('cta.title')}</h2>
              <p className="text-xl text-muted-foreground mb-8">
                {t('cta.description')}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/gpu-test" title={t('linkTitles.startTest')}>
                  <Button size="lg" className="text-lg px-8">
                    {t('cta.startBenchmark')}
                  </Button>
                </Link>
                <Link href="/how-to-use" title={t('linkTitles.howToUseGuide')}>
                  <Button size="lg" variant="outline" className="text-lg px-8">
                    {t('cta.howToUse')}
                  </Button>
                </Link>
              </div>
            </Card>
          </section>

        </div>
      </main>

      <Footer />
    </>
  )
}
