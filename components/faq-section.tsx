import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

type FaqItem = {
  question: string
  answer: string
}

const SITE_ORIGIN = "https://www.volumeshader.dev"

const faqs: FaqItem[] = [
  {
    question: "What is Volume Shader?",
    answer:
      "Volume Shader is a web-based GPU performance testing tool that uses 3D volume rendering to stress test your graphics card while providing visual feedback and performance metrics.",
  },
  {
    question: "What is Volume Shader BM?",
    answer:
      "Volume Shader BM refers to the Volume Shader Benchmark - a GPU performance testing tool that measures your graphics card capabilities through real-time 3D rendering. BM stands for 'benchmark,' which evaluates GPU performance by rendering complex volumetric fractals using WebGL technology. The benchmark provides FPS metrics, frame times, and GPU utilization data to help you understand your graphics card's rendering capabilities. It's completely browser-based and requires no installation.",
  },
  {
    question: "Volume Shader BM kya hai? (What is Volume Shader BM in Hindi)",
    answer:
      "Volume Shader BM ek GPU performance testing tool hai jo aapke graphics card ki capabilities ko measure karta hai. BM matlab 'benchmark' hai, jo 3D volume rendering ke through GPU ki performance test karta hai. Yeh tool WebGL technology use karke complex fractals render karta hai aur FPS, frame time, aur GPU utilization data provide karta hai. Aap is tool ko seedha browser mein use kar sakte hain, koi installation ki zarurat nahi hai.",
  },
  {
    question: "Does Volume Shader run on CPU or GPU?",
    answer:
      "Volume Shader runs exclusively on your GPU (Graphics Processing Unit), not on the CPU. The benchmark uses WebGL fragment shaders that execute directly on the graphics card's parallel processing cores. This GPU-based rendering approach allows the tool to perform complex ray marching calculations for volumetric rendering at real-time speeds. While the CPU handles basic coordination and input, all intensive rendering computations happen on the GPU, making it an accurate GPU performance test.",
  },
  {
    question: "How to make Volume Shader BM fast?",
    answer:
      "To make Volume Shader BM run faster, start with the 'Ultra Low' or 'Low' preset for better performance. Reduce Kernel Iterations (controls detail level), increase Step Size (sampling stride), and lower Resolution Scale to improve FPS. Close other GPU-intensive applications and browser tabs. Ensure your GPU drivers are updated to the latest version. For laptops, use high-performance power mode and plug into AC power. These optimizations can significantly increase frame rates while maintaining smooth rendering.",
  },
  {
    question: "How to make Volume Shader no lag?",
    answer:
      "To eliminate lag in Volume Shader, select a lower preset (Ultra Low or Low) that matches your GPU capabilities. Reduce the Kernel Iterations to 2-4, increase Step Size to 0.004-0.008, and lower Resolution Scale to 0.25-0.75. Close all background applications, especially video players and other browser tabs. Update your graphics drivers and ensure hardware acceleration is enabled in your browser settings. Monitor the FPS counter - aim for stable 30+ FPS for smooth performance without lag or stuttering.",
  },
  {
    question: "Do I need a powerful GPU to use it?",
    answer:
      "Volume Shader works with most modern GPUs that support WebGL. The tool will adjust the complexity based on your hardware capabilities.",
  },
  {
    question: "What performance data does it provide?",
    answer:
      "Volume Shader measures FPS (frames per second), frame times, and basic GPU utilization during the 3D rendering test.",
  },
  {
    question: "Is it safe for my GPU?",
    answer:
      "Yes, Volume Shader uses standard WebGL rendering that's safe for your graphics card. It doesn't overclock or modify your hardware settings.",
  },
  {
    question: "What's the difference between GPU and CPU rendering?",
    answer:
      "GPU rendering uses parallel processing across thousands of cores to handle graphics workloads efficiently, making it ideal for real-time 3D rendering. CPU rendering uses fewer, more powerful cores better suited for sequential tasks. Volume Shader exclusively uses GPU rendering because volumetric ray marching requires massive parallel computation - processing each pixel simultaneously. A typical GPU can render complex shaders 10-100x faster than CPU-based rendering, which is why modern 3D applications and benchmarks leverage GPU acceleration.",
  },
  {
    question: "Why does my GPU get hot during the benchmark?",
    answer:
      "Volume Shader BM intentionally stress-tests your GPU by rendering complex 3D fractals, which pushes your graphics card to work at high capacity. This intensive rendering generates heat as the GPU processes millions of calculations per second. This is normal and safe - modern GPUs have built-in thermal protection that throttles performance or shuts down if temperatures become unsafe. Ensure proper ventilation, clean dust from cooling fans, and monitor temperatures using GPU monitoring software. Consider reducing preset quality if temperatures concern you.",
  },
  {
    question: "Can I compare my results with others?",
    answer:
      "Currently, Volume Shader provides individual performance metrics. Future versions may include comparison features.",
  },
  {
    question: "What browsers are supported?",
    answer: "Volume Shader works in modern browsers that support WebGL, including Chrome, Firefox, Safari, and Edge.",
  },
  {
    question: "How accurate is the Volume Shader benchmark?",
    answer:
      "Volume Shader provides accurate GPU performance metrics for WebGL workloads, measuring real-time frame rates and render times. However, results vary based on browser efficiency, driver versions, and background processes. For consistent benchmarking, use the same preset across devices, close background apps, and run multiple tests. While it accurately reflects GPU shader performance, it's specifically designed for volumetric rendering workloads and may not represent performance in all graphics scenarios like gaming or professional 3D applications.",
  },
]

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_ORIGIN}/#faq`,
  mainEntity: faqs.map((faq, index) => ({
    "@type": "Question",
    "@id": `${SITE_ORIGIN}/#faq-q${index + 1}`,
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
} as const

export function FAQSection() {
  return (
    <section id="faq" className="py-20 md:py-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl mb-4">Frequently Asked Questions</h2>
          <p className="text-lg text-muted-foreground text-balance">
            Common questions about Volume Shader GPU testing.
          </p>
        </div>

        <div className="mx-auto max-w-3xl">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left text-lg font-medium">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-base text-muted-foreground leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
