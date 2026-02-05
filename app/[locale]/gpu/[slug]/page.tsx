import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'
import { Footer } from '@/components/footer'
import { deviceEntries } from '@/lib/data/devices-data'
import { toGpuSlug, fromGpuSlug } from '@/lib/utils/gpu-slug'
import { getAggregatedLeaderboard } from '@/lib/data/leaderboard-aggregate'
import { CiteThisPage } from '@/components/cite-this-page'

export async function generateStaticParams() {
  return deviceEntries.map(item => ({ slug: toGpuSlug(item.name) }))
}

export async function generateMetadata({
  params: { locale, slug }
}: {
  params: { locale: string; slug: string }
}): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const gpuName = fromGpuSlug(slug, deviceEntries.map(item => item.name))
  if (!gpuName) {
    return {}
  }

  const path = `/gpu/${slug}`
  const canonical = buildCanonicalUrl(locale as Locale, path)
  const languages = buildHreflangMap(path)

  return {
    title: `${gpuName} WebGL Benchmark Results | Volume Shader BM`,
    description: `View ${gpuName} benchmark ranges, sample counts, and percentile performance on Volume Shader BM.`,
    alternates: {
      canonical,
      languages
    },
    openGraph: {
      title: `${gpuName} WebGL Benchmark Results`,
      description: `Percentile FPS and sample-based benchmark insights for ${gpuName}.`,
      url: canonical,
      type: 'article'
    }
  }
}

export default async function GpuSlugPage({
  params: { slug }
}: {
  params: { locale: string; slug: string }
}) {
  const gpuName = fromGpuSlug(slug, deviceEntries.map(item => item.name))
  if (!gpuName) {
    notFound()
  }

  const curated = deviceEntries.find(item => item.name === gpuName)
  const [pcAgg, phoneAgg] = await Promise.all([
    getAggregatedLeaderboard('balanced', 'pc', 500),
    getAggregatedLeaderboard('balanced', 'phone', 500)
  ])

  const inPc = pcAgg.entries.find(item => item.gpuName.toLowerCase() === gpuName.toLowerCase())
  const inPhone = phoneAgg.entries.find(item => item.gpuName.toLowerCase() === gpuName.toLowerCase())
  const stat = inPc ?? inPhone

  const vendor = gpuName.split(' ')[0]
  const sameVendor = deviceEntries
    .filter(item => item.name.startsWith(vendor) && item.name !== gpuName)
    .slice(0, 5)

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-12 max-w-5xl">
        <h1 className="text-4xl font-bold mb-3">{gpuName} Benchmark Profile</h1>
        <p className="text-muted-foreground mb-8">
          Dedicated GPU landing page with percentile range, sample count (N), and updated timestamps.
        </p>

        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <div className="rounded-lg border p-5">
            <h2 className="font-semibold mb-2">Primary Metric (p50)</h2>
            <p className="text-3xl font-bold text-primary">{stat ? stat.p50Fps.toFixed(1) : curated?.fps ?? 'N/A'} FPS</p>
            <p className="text-sm text-muted-foreground mt-1">
              p10/p90: {stat ? `${stat.p10Fps.toFixed(1)} / ${stat.p90Fps.toFixed(1)}` : 'N/A'}
            </p>
          </div>
          <div className="rounded-lg border p-5">
            <h2 className="font-semibold mb-2">Data Quality</h2>
            <p className="text-sm">Samples (N): <span className="font-semibold">{stat?.sampleCount ?? 0}</span></p>
            <p className="text-sm">Last Updated: <span className="font-semibold">{stat?.updatedAt ?? 'N/A'}</span></p>
            <p className="text-sm">Generated: <span className="font-semibold">{(inPc ? pcAgg.generatedAt : phoneAgg.generatedAt) ?? 'N/A'}</span></p>
          </div>
        </div>

        <div className="rounded-lg border p-5 mb-8">
          <h2 className="text-xl font-semibold mb-3">Comparison (same vendor)</h2>
          <ul className="space-y-2 text-sm">
            {sameVendor.map(item => (
              <li key={item.name} className="flex justify-between border-b pb-2">
                <a href={`/en/gpu/${toGpuSlug(item.name)}`} className="text-primary underline">{item.name}</a>
                <span>{item.fps} FPS ({item.preset})</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mb-8">
          <CiteThisPage
            title={`${gpuName} Benchmark Profile - Volume Shader BM`}
            url={`https://www.volumeshader.dev/en/gpu/${slug}`}
            summary={`GPU=${gpuName}; p50=${stat?.p50Fps ?? 'N/A'}; p10=${stat?.p10Fps ?? 'N/A'}; p90=${stat?.p90Fps ?? 'N/A'}; N=${stat?.sampleCount ?? 0}; updated=${stat?.updatedAt ?? 'N/A'}`}
          />
        </div>

        <div className="rounded-lg border p-5 text-sm text-muted-foreground">
          <h2 className="text-xl text-foreground font-semibold mb-3">Reference</h2>
          <p>Leaderboard source: <a className="text-primary underline" href="/en/leaderboard/balanced/pc">Balanced Desktop Leaderboard</a></p>
          <p>Methodology: <a className="text-primary underline" href="/en/methodology">How metrics are calculated</a></p>
          <p>Dataset export: <a className="text-primary underline" href="/data/leaderboard_balanced_pc.json">JSON dataset</a></p>
        </div>
      </main>

      <Footer />
    </div>
  )
}
