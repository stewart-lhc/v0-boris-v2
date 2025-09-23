import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Volume Shader BM Test - Real-Time GPU Benchmark",
  
  description:
    "Run volume shader BM test now! Real-time GPU benchmark with WebGL 3D rendering. Test graphics card performance, export results & share scores ⚡ Free online tool",
  
  keywords: [
    "volume shader bm test",
    "volume shader gpu test", 
    "gpu benchmark test",
    "webgl performance test",
    "graphics card benchmark",
    "3d rendering test",
    "mandelbulb benchmark",
    "gpu stress test",
    "browser gpu benchmark"
  ],
  
  openGraph: {
    type: "website",
    url: "/gpu-test",
    title: "Volume Shader BM Test - Real-Time GPU Benchmark",
    description: "Run volume shader BM test now! Real-time GPU benchmark with WebGL 3D rendering. Test graphics card performance, export results & share scores ⚡",
    images: [
      {
        url: "/gpu-test-og.png",
        width: 1200,
        height: 630,
        alt: "Volume Shader GPU Benchmark Interface",
        type: "image/png",
      }
    ],
  },
  
  twitter: {
    card: "summary_large_image",
    title: "Volume Shader BM Test - Real-Time GPU Benchmark",
    description: "Test your GPU with volume shader BM benchmark. WebGL 3D rendering test with real-time FPS metrics ⚡",
    images: ["/gpu-test-twitter.png"],
  },
  
  alternates: {
    canonical: "/gpu-test",
  },
  
  robots: {
    index: true,
    follow: true,
  },
}

export default function GPUTestLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}