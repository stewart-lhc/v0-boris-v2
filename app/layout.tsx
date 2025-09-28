import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
// Schema markup inlined to prevent Next.js duplication
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL('https://www.volumeshader.dev'),
  
  title: {
    default: "Volume Shader BM - GPU Test & 3D Benchmark",
    template: "%s | Volume Shader BM"
  },
  
  icons: {
    icon: '/logo.png',
    apple: '/apple-touch-icon.png',
  },
  
  description:
    "Free volume shader GPU test with real-time 3D rendering. Benchmark graphics card using WebGL volume shader. Browser-based performance test tool ✓",
  
  keywords: [
    "volume shader",
    "volume shader bm",
    "volume shader test",
    "webgl benchmark",
    "3d rendering"
  ],
  
  authors: [{ name: "Volume Shader Team" }],
  creator: "Volume Shader",
  publisher: "Volume Shader",
  
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Volume Shader BM",
    title: "Volume Shader BM - GPU Test & 3D Benchmark",
    description: "Free volume shader GPU test with real-time 3D rendering. Benchmark graphics card using WebGL volume shader. Browser-based performance test ✓",
    images: [
      {
        url: "/android-chrome-512x512.png",
        width: 512,
        height: 512,
        alt: "Volume Shader GPU Benchmark Test",
        type: "image/png",
      }
    ],
  },
  
  twitter: {
    card: "summary_large_image",
    title: "Volume Shader BM - GPU Test & 3D Benchmark",
    description: "Free volume shader test with real-time 3D rendering. Benchmark your graphics card performance now ✓",
    images: ["/android-chrome-512x512.png"],
    creator: "@volumeshader",
  },
  
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  
  verification: {
    // google: "your-google-verification-code",
    // yandex: "your-yandex-verification-code",
  },
  
  alternates: {
    canonical: "https://www.volumeshader.dev/",
  },
  
  generator: "Next.js",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        {/* Inline schema markup to prevent duplication */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": "Volume Shader BM",
              "applicationCategory": "UtilitiesApplication",
              "operatingSystem": "Web Browser (Chrome, Firefox, Safari, Edge)",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              },
              "description": "Free browser-based GPU performance test using WebGL volume rendering. Benchmark your graphics card with real-time 3D Mandelbulb fractal rendering and detailed FPS metrics.",
              "url": "https://www.volumeshader.dev",
              "screenshot": "https://www.volumeshader.dev/og-image.png",
              "featureList": [
                "Real-time 3D Volume Rendering",
                "GPU Performance Metrics (FPS, Frame Time)",
                "Ray Marching Mandelbulb Fractal",
                "WebGL Hardware Detection",
                "CSV Export for Benchmark Results",
                "Social Media Sharing",
                "Interactive Camera Controls",
                "Preset Performance Profiles"
              ],
              "browserRequirements": "Requires WebGL-enabled browser",
              "softwareVersion": "1.0",
              "author": {
                "@type": "Organization",
                "name": "Volume Shader Team"
              }
            })
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": [
                {
                  "@type": "Question",
                  "name": "What is Volume Shader BM?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Volume Shader BM (Benchmark) is a free, browser-based GPU performance test that uses WebGL 3D volume rendering to measure your graphics card capabilities. BM stands for 'benchmark' which evaluates GPU performance by rendering complex volumetric fractals using WebGL technology. It provides FPS metrics, frame times, and GPU utilization data completely in-browser without installation."
                  }
                },
                {
                  "@type": "Question",
                  "name": "Does Volume Shader run on CPU or GPU?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Volume Shader BM runs exclusively on your GPU using WebGL fragment shaders that execute directly on the graphics card's parallel processing cores. While the CPU handles basic coordination and input, all intensive rendering computations happen on the GPU, making it an accurate GPU performance test."
                  }
                },
                {
                  "@type": "Question",
                  "name": "How to make Volume Shader BM fast?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "To make Volume Shader BM run faster: 1) Start with 'Ultra Low' or 'Low' preset, 2) Reduce Kernel Iterations (controls detail), 3) Increase Step Size (sampling stride), 4) Lower Resolution Scale to improve FPS, 5) Close GPU-intensive apps and browser tabs, 6) Update GPU drivers, 7) Use high-performance power mode for laptops."
                  }
                },
                {
                  "@type": "Question",
                  "name": "How to make Volume Shader no lag?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "To eliminate lag in Volume Shader: 1) Select Ultra Low or Low preset, 2) Reduce Kernel Iterations to 2-4, 3) Increase Step Size to 0.004-0.008, 4) Lower Resolution Scale to 0.25-0.75, 5) Close background applications, 6) Update graphics drivers, 7) Enable hardware acceleration in browser. Aim for stable 30+ FPS for smooth performance."
                  }
                },
                {
                  "@type": "Question",
                  "name": "What's the difference between GPU and CPU rendering?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "GPU rendering uses parallel processing across thousands of cores for graphics workloads, making it 10-100x faster for shader-based tasks like volume rendering. CPU rendering uses fewer, more powerful cores for sequential tasks. Volume Shader exclusively uses GPU rendering because volumetric ray marching requires massive parallel computation."
                  }
                },
                {
                  "@type": "Question",
                  "name": "Why does my GPU get hot during the benchmark?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Volume Shader BM intentionally stress-tests your GPU by rendering complex 3D fractals, pushing your graphics card to high capacity. This intensive rendering generates heat as the GPU processes millions of calculations per second. This is normal and safe - modern GPUs have built-in thermal protection that throttles performance if temperatures become unsafe."
                  }
                },
                {
                  "@type": "Question",
                  "name": "How accurate is the Volume Shader benchmark?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Volume Shader provides accurate GPU performance metrics for WebGL workloads, measuring real-time frame rates and render times. However, results vary based on browser efficiency, driver versions, and background processes. For consistent benchmarking, use the same preset across devices, close background apps, and run multiple tests."
                  }
                },
                {
                  "@type": "Question",
                  "name": "What browsers are supported?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Volume Shader works in modern browsers that support WebGL, including Chrome (recommended), Firefox, Safari, and Edge. All require WebGL 1.0 support and hardware acceleration enabled."
                  }
                }
              ]
            })
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "Volume Shader",
              "url": "https://www.volumeshader.dev",
              "logo": "https://www.volumeshader.dev/og-image.png",
              "sameAs": [
                "https://github.com/yourusername/volume-shader"
              ]
            })
          }}
        />
        {/* Defer Google Analytics to avoid render blocking */}
        <script
          defer
          src="https://www.googletagmanager.com/gtag/js?id=G-PJ20HF4HQS"
        />
        <script
          defer
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-PJ20HF4HQS');
            `,
          }}
        />
        {/* Defer Google AdSense to avoid render blocking */}
        <script
          defer
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2180978564190653"
          crossOrigin="anonymous"
        />
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`}>
        <Suspense fallback={null}>{children}</Suspense>
        <Analytics />
      </body>
    </html>
  )
}
