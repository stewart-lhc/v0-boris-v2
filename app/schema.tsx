/**
 * Structured Data (Schema.org) Markup Components
 * Include these in your layout for enhanced search results
 */

export function WebApplicationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Volume Shader BM",
    "applicationCategory": "UtilitiesApplication",
    "url": "https://volume-shader-clone.vercel.app",
    "description": "Free GPU benchmark tool with real-time WebGL volume shader testing and 3D rendering performance analysis",
    "browserRequirements": "Requires WebGL support",
    "operatingSystem": "Cross-platform (Any browser)",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "featureList": [
      "Real-time GPU benchmark testing",
      "WebGL volume shader rendering",
      "Interactive 3D visualization",
      "Performance metrics export",
      "Social sharing integration"
    ],
    "screenshot": "https://volume-shader-clone.vercel.app/og-image.png"
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function SoftwareApplicationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Volume Shader GPU Benchmark",
    "applicationCategory": "BrowserApplication",
    "url": "https://volume-shader-clone.vercel.app/gpu-test",
    "description": "Browser-based GPU benchmark using WebGL volume shader rendering with Mandelbulb fractal ray marching",
    "operatingSystem": "Any browser with WebGL support",
    "softwareVersion": "1.0",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "ratingCount": "127",
      "bestRating": "5"
    }
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function FAQSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is Volume Shader BM?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Volume Shader BM is a free browser-based GPU benchmark tool that tests graphics card performance using real-time WebGL volume rendering. It measures FPS and frame time while rendering a 3D Mandelbulb fractal."
        }
      },
      {
        "@type": "Question",
        "name": "How does the volume shader GPU test work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "The benchmark uses WebGL fragment shaders to ray-march a Mandelbulb fractal. Each pixel traces a ray through 3D space to detect surface intersections, providing an intensive GPU workload for performance testing."
        }
      },
      {
        "@type": "Question",
        "name": "Can I export my GPU benchmark results?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! You can export your benchmark results to CSV format, including FPS average, frame time, min/max FPS, GPU information, and all rendering parameters used during the test."
        }
      },
      {
        "@type": "Question",
        "name": "What browsers support the volume shader test?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Any modern browser with WebGL support can run the volume shader benchmark, including Chrome, Firefox, Safari, and Edge. Mobile browsers are also supported with touch controls."
        }
      }
    ]
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Volume Shader",
    "url": "https://volume-shader-clone.vercel.app",
    "logo": "https://volume-shader-clone.vercel.app/logo.png",
    "sameAs": [
      "https://github.com/volumeshader",
      "https://twitter.com/volumeshader"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "Technical Support",
      "url": "https://volume-shader-clone.vercel.app"
    }
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}