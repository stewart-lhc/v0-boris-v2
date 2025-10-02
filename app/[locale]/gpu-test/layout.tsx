import type { Metadata } from "next"
import { locales, type Locale } from '@/i18n'

type Props = {
  params: { locale: string }
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const canonicalPath = locale === 'en' ? '/gpu-test' : `/${locale}/gpu-test`

  return {
    title: "Volume Shader Test - Real-Time Benchmark",

    description:
      "Run volume shader test now! Real-time benchmark with WebGL 3D rendering. Test graphics card, export results & share scores ⚡ Free tool",

    keywords: [
      "volume shader",
      "volume shader test",
      "webgl rendering",
      "3d benchmark"
    ],

    openGraph: {
      type: "website",
      url: canonicalPath,
      title: "Volume Shader Test - Real-Time Benchmark",
      description: "Run volume shader test now! Real-time benchmark with WebGL 3D rendering. Test graphics card, export results & share scores ⚡",
      images: [
        {
          url: "/android-chrome-512x512.png",
          width: 512,
          height: 512,
          alt: "Volume Shader GPU Benchmark Interface",
          type: "image/png",
        }
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: "Volume Shader Test - Real-Time Benchmark",
      description: "Test your card with volume shader benchmark. WebGL 3D rendering test with real-time FPS metrics ⚡",
      images: ["/android-chrome-512x512.png"],
    },

    alternates: {
      canonical: `https://www.volumeshader.dev${canonicalPath}`,
    },

    robots: {
      index: true,
      follow: true,
    },
  }
}

export default function GPUTestLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}