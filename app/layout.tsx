import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { SchemaMarkup } from "@/components/schema-markup"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL('https://volumeshader.dev'),
  
  title: {
    default: "Volume Shader BM - GPU Test & WebGL Benchmark Tool",
    template: "%s | Volume Shader BM"
  },
  
  description:
    "Free volume shader GPU test with real-time 3D rendering. Benchmark your graphics card using WebGL volume shader BM test. Browser-based GPU performance analyzer ✓",
  
  keywords: [
    "volume shader bm",
    "volume shader test", 
    "volume shader gpu test",
    "volume shader bm test",
    "gpu benchmark",
    "webgl benchmark",
    "gpu performance test",
    "graphics card test",
    "3d rendering benchmark",
    "browser gpu test",
    "volume shader github"
  ],
  
  authors: [{ name: "Volume Shader Team" }],
  creator: "Volume Shader",
  publisher: "Volume Shader",
  
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Volume Shader BM",
    title: "Volume Shader BM - GPU Test & WebGL Benchmark Tool",
    description: "Free volume shader GPU test with real-time 3D rendering. Benchmark your graphics card using WebGL volume shader BM test. Browser-based GPU performance analyzer ✓",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Volume Shader GPU Benchmark Test",
        type: "image/png",
      }
    ],
  },
  
  twitter: {
    card: "summary_large_image",
    title: "Volume Shader BM - GPU Test & WebGL Benchmark Tool",
    description: "Free volume shader GPU test with real-time 3D rendering. Benchmark your graphics card performance now ✓",
    images: ["/twitter-image.png"],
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
    canonical: "/",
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
        <SchemaMarkup />
        <script 
          async 
          src="https://www.googletagmanager.com/gtag/js?id=G-PJ20HF4HQS"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-PJ20HF4HQS');
            `,
          }}
        />
        <script 
          async 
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
