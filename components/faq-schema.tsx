import Script from 'next/script'

interface FAQItem {
  question: string
  answer: string
}

interface FAQSchemaProps {
  faqs: FAQItem[]
}

export function FAQSchema({ faqs }: FAQSchemaProps) {
  if (!faqs || faqs.length === 0) return null

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((faq, index) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  }

  return (
    <Script
      id="faq-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(faqSchema)
      }}
    />
  )
}

// Predefined FAQ data for common questions
export const commonFAQs = [
  {
    question: "What is Volume Shader BM?",
    answer: "Volume Shader BM is a WebGL-based GPU benchmark that tests your graphics card's performance using advanced 3D volume rendering techniques. It renders complex Mandelbulb fractals in real-time to measure your GPU's computational power."
  },
  {
    question: "How does the GPU benchmark work?",
    answer: "The benchmark uses ray marching algorithms to render 3D fractals. It measures FPS (frames per second), frame time, and GPU utilization while adjusting resolution and complexity settings to find your graphics card's optimal performance level."
  },
  {
    question: "What do the benchmark results mean?",
    answer: "Results show your GPU's performance compared to other users. Higher FPS indicates better performance. The benchmark also provides percentile rankings and stability scores to help you understand how your GPU performs under sustained load."
  },
  {
    question: "Is Volume Shader BM safe for my GPU?",
    answer: "Yes, the benchmark is designed to be safe. It includes thermal monitoring and automatically stops if temperatures exceed safe limits. The test duration is limited and doesn't push your GPU beyond normal gaming loads."
  },
  {
    question: "What browsers are supported?",
    answer: "Volume Shader BM works best on modern browsers with WebGL2 support, including Chrome 85+, Firefox 79+, Safari 14+, and Edge 85+. WebGPU support is available on supported browsers for even better performance."
  },
  {
    question: "Can I compare my results with others?",
    answer: "Yes! Your results are automatically added to our global leaderboard where you can compare performance with users worldwide. Results are categorized by device type (phone/PC) and preset quality levels."
  },
  {
    question: "How often should I run the benchmark?",
    answer: "For consistent results, run the benchmark after your device has been running for a few minutes. Avoid running multiple benchmarks simultaneously. You can test different presets to find your GPU's sweet spot."
  },
  {
    question: "What affects benchmark performance?",
    answer: "Performance depends on your GPU model, driver version, browser choice, background applications, thermal throttling, and power settings. Close unnecessary programs for most accurate results."
  }
]