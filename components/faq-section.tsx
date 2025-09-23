import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const faqs = [
  {
    question: "What is Volume Shader?",
    answer:
      "Volume Shader is a web-based GPU performance testing tool that uses 3D volume rendering to stress test your graphics card while providing visual feedback and performance metrics.",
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
    question: "Can I compare my results with others?",
    answer:
      "Currently, Volume Shader provides individual performance metrics. Future versions may include comparison features.",
  },
  {
    question: "What browsers are supported?",
    answer: "Volume Shader works in modern browsers that support WebGL, including Chrome, Firefox, Safari, and Edge.",
  },
]

export function FAQSection() {
  return (
    <section id="faq" className="py-20 md:py-32">
      <div className="container">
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
