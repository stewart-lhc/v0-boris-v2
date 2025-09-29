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
        {/* Ezoic Privacy Scripts - Must load first for compliance */}
        <script src="https://cmp.gatekeeperconsent.com/min.js" data-cfasync="false"></script>
        <script src="https://the.gatekeeperconsent.com/cmp.min.js" data-cfasync="false"></script>

        {/* Ezoic Header Script - Initialize ad system */}
        <script async src="//www.ezojs.com/ezoic/sa.min.js"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.ezstandalone = window.ezstandalone || {};
              ezstandalone.cmd = ezstandalone.cmd || [];
            `,
          }}
        />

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
