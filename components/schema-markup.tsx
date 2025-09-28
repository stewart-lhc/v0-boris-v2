export function SchemaMarkup() {
  const softwareApplicationSchema = {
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
  }

  const faqPageSchema = {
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
  }

  const webApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Volume Shader GPU Benchmark",
    "url": "https://www.volumeshader.dev",
    "description": "Browser-based WebGL GPU performance testing tool with real-time 3D volume rendering and FPS metrics.",
    "applicationCategory": "BrowserApplication",
    "operatingSystem": "Any (Web-based)",
    "offers": {
      "@type": "Offer",
      "price": "0"
    }
  }

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Volume Shader",
    "url": "https://www.volumeshader.dev",
    "logo": "https://www.volumeshader.dev/og-image.png",
    "sameAs": [
      "https://github.com/yourusername/volume-shader"
    ]
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplicationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
    </>
  )
}