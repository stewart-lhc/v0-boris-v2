import type { Metadata } from 'next'
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'
import { Footer } from '@/components/footer'

const datasetSchema = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  "name": "Volume Shader BM Leaderboard Samples",
  "description": "GPU benchmark leaderboard samples and curated device performance data for Volume Shader BM.",
  "url": "https://www.volumeshader.dev/en/methodology",
  "license": "https://www.volumeshader.dev/privacy",
  "creator": {
    "@type": "Organization",
    "name": "Volume Shader BM"
  },
  "distribution": [
    {
      "@type": "DataDownload",
      "encodingFormat": "text/csv",
      "contentUrl": "https://www.volumeshader.dev/data/leaderboard_balanced_pc.csv"
    },
    {
      "@type": "DataDownload",
      "encodingFormat": "application/json",
      "contentUrl": "https://www.volumeshader.dev/data/leaderboard_balanced_pc.json"
    },
    {
      "@type": "DataDownload",
      "encodingFormat": "text/csv",
      "contentUrl": "https://www.volumeshader.dev/data/devices.csv"
    },
    {
      "@type": "DataDownload",
      "encodingFormat": "application/json",
      "contentUrl": "https://www.volumeshader.dev/data/devices.json"
    }
  ]
} as const

const pageTitle = 'Volume Shader BM Methodology'
const pageDescription =
  'Understand how Volume Shader BM measures GPU performance: rendering pipeline, presets, sampling duration, statistics, and data quality controls.'

export async function generateMetadata({
  params: { locale }
}: {
  params: { locale: string }
}): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const canonical = buildCanonicalUrl(locale as Locale, '/methodology')
  const languages = buildHreflangMap('/methodology')

  return {
    title: pageTitle,
    description: pageDescription,
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: canonical,
      type: 'article',
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 512,
          height: 512,
          alt: pageTitle,
          type: 'image/png'
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
      images: ['/android-chrome-512x512.png']
    },
    alternates: {
      canonical,
      languages
    }
  }
}

export default function MethodologyPage() {
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-3">{pageTitle}</h1>
          <p className="text-lg text-muted-foreground">{pageDescription}</p>
        </div>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetSchema) }}
        />

        <div className="space-y-10 text-sm text-muted-foreground leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-foreground">Test Scene & Rendering Pipeline</h2>
            <p>
              Volume Shader BM renders a Mandelbulb fractal using WebGL fragment shaders and
              ray marching. Each pixel traces a ray through 3D space, evaluates the distance
              estimator, and shades the final hit point. The camera orbits continuously to keep
              the workload consistent across devices and runs.
            </p>
            <p>
              The benchmark focuses on GPU shader throughput, math instruction efficiency, and
              fill-rate limits. CPU work is minimal and primarily coordinates frame submission.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-foreground">Presets & Resolution Scaling</h2>
            <p>
              Presets (Ultra Low → Very High) adjust kernel iterations, step size, and resolution
              scale to target different GPU tiers. Mobile and desktop devices use preset values
              calibrated for their expected performance ranges to keep comparisons fair.
            </p>
            <p>
              Resolution scale multiplies the base render size (1024×1024). Higher values increase
              detail but raise GPU load non-linearly. Kernel iterations and step size balance
              fractal precision against frame rate.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-foreground">Sampling Duration & Statistics</h2>
            <p>
              A single run captures frame time samples over a short window to calculate FPS, min/max
              FPS, and stability. Leaderboard entries aggregate multiple submissions per GPU,
              reporting median (p50) FPS by default and tracking sample count (N).
            </p>
            <p>
              Extreme outliers are filtered by removing invalid or unstable submissions and
              excluding duplicates from the same session.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-foreground">WebGL2 vs WebGPU</h2>
            <p>
              The benchmark defaults to WebGL2 for broad compatibility. When WebGPU is available,
              it can be used to capture newer GPU capabilities, but workloads are kept comparable.
              Results are labeled by API so you can compare like-for-like.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-foreground">Factors That Impact Scores</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Browser and driver versions (shader compiler differences).</li>
              <li>Thermal throttling and power mode (especially on laptops and phones).</li>
              <li>Background workloads (other tabs, apps, or system tasks).</li>
              <li>Resolution scale and preset adjustments.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-foreground">Data Quality Controls</h2>
            <p>
              Submissions are grouped by device type and preset. Duplicate sessions and obviously
              invalid samples are excluded. Each leaderboard entry surfaces sample count, last update
              time, and the statistic used for ranking.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-semibold text-foreground">Dataset Downloads</h2>
            <p>
              Download the latest leaderboard samples and curated device performance data in CSV or
              JSON format:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <a className="text-primary underline" href="/data/leaderboard_balanced_pc.csv">
                  Leaderboard Samples (Balanced • Desktop) - CSV
                </a>
              </li>
              <li>
                <a className="text-primary underline" href="/data/leaderboard_balanced_pc.json">
                  Leaderboard Samples (Balanced • Desktop) - JSON
                </a>
              </li>
              <li>
                <a className="text-primary underline" href="/data/devices.csv">
                  Curated Device List - CSV
                </a>
              </li>
              <li>
                <a className="text-primary underline" href="/data/devices.json">
                  Curated Device List - JSON
                </a>
              </li>
            </ul>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
