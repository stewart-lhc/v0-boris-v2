import type { Metadata } from "next"
import { getTranslations } from 'next-intl/server';
import { BlogPostCard } from "@/components/blog/blog-post-card"
import { BlogHeader } from "@/components/blog/blog-header"

export async function generateMetadata({
  params: { locale }
}: {
  params: { locale: string }
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'blog' });

  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      type: "website",
    },
  };
}

const blogPosts = [
  {
    slug: "how-to-benchmark-gpu-complete-guide",
    title: "How to Benchmark Your GPU: Complete Guide",
    excerpt: "Learn the fundamentals of GPU benchmarking, from choosing the right tools to interpreting results accurately. This comprehensive guide covers everything you need to know about graphics card performance testing.",
    date: "2024-01-15",
    readTime: "12 min",
    tags: ["GPU Benchmark", "Graphics Card Test", "Performance Testing"],
    image: "/images/blog/gpu-benchmarking-guide.jpg"
  },
  {
    slug: "webgl-vs-webgpu-performance-comparison",
    title: "WebGL vs WebGPU: Performance Comparison",
    excerpt: "Explore the key differences between WebGL and WebGPU, their performance characteristics, and when to use each technology for optimal GPU utilization in web applications.",
    date: "2024-01-12",
    readTime: "10 min",
    tags: ["WebGL", "WebGPU", "Web Graphics"],
    image: "/images/blog/webgl-webgpu-comparison.jpg"
  },
  {
    slug: "gpu-performance-metrics-explained",
    title: "GPU Performance Metrics Explained (FPS, Frame Time, Utilization)",
    excerpt: "Understand the essential GPU performance metrics including FPS, frame time, GPU utilization, memory bandwidth, and thermal performance. Learn how to interpret these metrics for accurate benchmarking.",
    date: "2024-01-10",
    readTime: "15 min",
    tags: ["FPS", "Frame Time", "GPU Metrics"],
    image: "/images/blog/gpu-metrics.jpg"
  },
  {
    slug: "amd-vs-nvidia-vs-intel-gpu-benchmarking",
    title: "AMD vs NVIDIA vs Intel: GPU Benchmarking Deep Dive",
    excerpt: "Comprehensive comparison of GPU benchmarking approaches for AMD Radeon, NVIDIA GeForce, and Intel Arc graphics cards. Learn the strengths and limitations of each architecture.",
    date: "2024-01-08",
    readTime: "18 min",
    tags: ["AMD", "NVIDIA", "Intel", "GPU Comparison"],
    image: "/images/blog/gpu-vendors.jpg"
  },
  {
    slug: "mobile-gpu-benchmarking-guide",
    title: "Mobile GPU Benchmarking: What You Need to Know",
    excerpt: "Discover the unique challenges and techniques for benchmarking mobile GPUs in smartphones and tablets. Compare Apple A-series, Qualcomm Adreno, and ARM Mali architectures.",
    date: "2024-01-05",
    readTime: "14 min",
    tags: ["Mobile GPU", "Smartphone", "Tablet"],
    image: "/images/blog/mobile-gpu.jpg"
  },
  {
    slug: "understanding-thermal-throttling-gpu",
    title: "Understanding Thermal Throttling in GPU Tests",
    excerpt: "Learn how thermal throttling affects GPU benchmark results and how to account for temperature-based performance variations in your testing methodology.",
    date: "2024-01-03",
    readTime: "11 min",
    tags: ["Thermal Throttling", "GPU Temperature", "Performance"],
    image: "/images/blog/thermal-throttling.jpg"
  },
  {
    slug: "gpu-benchmarking-gaming-vs-professional",
    title: "GPU Benchmarking for Gaming vs Professional Workloads",
    excerpt: "Explore the differences between gaming and professional GPU benchmarks. Understand how workstation tasks like 3D rendering, video editing, and scientific computing require different testing approaches.",
    date: "2023-12-28",
    readTime: "16 min",
    tags: ["Gaming", "Professional", "Workstation"],
    image: "/images/blog/gaming-vs-professional.jpg"
  },
  {
    slug: "ray-marching-performance-analysis",
    title: "Ray Marching Performance Analysis",
    excerpt: "Deep dive into ray marching performance characteristics, computational complexity, and optimization techniques. Learn how volumetric rendering affects different GPU architectures.",
    date: "2023-12-25",
    readTime: "13 min",
    tags: ["Ray Marching", "Volumetric Rendering", "WebGL"],
    image: "/images/blog/ray-marching.jpg"
  },
  {
    slug: "optimize-gpu-settings-benchmarks",
    title: "How to Optimize GPU Settings for Better Benchmarks",
    excerpt: "Step-by-step guide to optimizing GPU settings for accurate benchmarking. Learn about power limits, memory clocks, fan curves, and driver optimizations.",
    date: "2023-12-22",
    readTime: "17 min",
    tags: ["GPU Optimization", "Overclocking", "Settings"],
    image: "/images/blog/gpu-optimization.jpg"
  },
  {
    slug: "common-gpu-benchmark-mistakes",
    title: "Common GPU Benchmark Mistakes to Avoid",
    excerpt: "Avoid these common pitfalls in GPU benchmarking that can lead to inaccurate results. Learn about proper test methodology, system preparation, and result interpretation.",
    date: "2023-12-20",
    readTime: "9 min",
    tags: ["Benchmarking Mistakes", "Testing Methodology", "Accuracy"],
    image: "/images/blog/benchmark-mistakes.jpg"
  }
];

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <BlogHeader />

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {blogPosts.map((post) => (
            <BlogPostCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </div>
  );
}