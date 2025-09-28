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
    "url": "https://www.volumeshader.dev",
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
    "screenshot": "https://www.volumeshader.dev/og-image.png"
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
    "url": "https://www.volumeshader.dev/gpu-test",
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


export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Volume Shader",
    "url": "https://www.volumeshader.dev",
    "logo": "https://www.volumeshader.dev/logo.png",
    "sameAs": [
      "https://github.com/volumeshader",
      "https://twitter.com/volumeshader"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "Technical Support",
      "url": "https://www.volumeshader.dev"
    }
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}