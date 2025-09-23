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
    "url": "https://volume-shader-clone.vercel.app",
    "screenshot": "https://volume-shader-clone.vercel.app/og-image.png",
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
          "text": "Volume Shader BM (Benchmark) is a free, browser-based GPU performance test that uses WebGL 3D volume rendering to measure your graphics card capabilities. It runs directly in your browser without requiring downloads or installations."
        }
      },
      {
        "@type": "Question",
        "name": "Does Volume Shader run on CPU or GPU?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Volume Shader BM runs exclusively on your GPU using WebGL fragment shaders. The CPU only handles UI interactions and performance monitoring, while all 3D rendering computations happen on the graphics card."
        }
      },
      {
        "@type": "Question",
        "name": "How to make Volume Shader BM fast?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "To optimize Volume Shader performance: 1) Start with the 'Ultra Low' preset, 2) Close background applications, 3) Lower Resolution Scale to 0.5x, 4) Reduce Kernel Iterations to 2-4, 5) Update GPU drivers, 6) Use Chrome or Edge browsers."
        }
      },
      {
        "@type": "Question",
        "name": "Can I use Volume Shader test on mobile phone?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Volume Shader works on mobile devices with WebGL support. Start with the 'Ultra Low' preset on phones. Use touch gestures to rotate and pinch-to-zoom for camera control."
        }
      }
    ]
  }

  const webApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Volume Shader GPU Benchmark",
    "url": "https://volume-shader-clone.vercel.app",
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
    "url": "https://volume-shader-clone.vercel.app",
    "logo": "https://volume-shader-clone.vercel.app/og-image.png",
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