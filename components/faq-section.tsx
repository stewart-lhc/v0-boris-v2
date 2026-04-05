"use client"
import { useTranslations } from 'next-intl'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { FaqAdBanner } from "@/components/ads"

type FaqItem = {
  question: string
  answer: string
}

const SITE_ORIGIN = "https://www.volumeshader.dev"

export function FAQSection() {
  const t = useTranslations('faq')
  const items = t.raw('items') as Array<FaqItem>

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_ORIGIN}/#faq`,
    mainEntity: items.map((faq, index) => ({
      "@type": "Question",
      "@id": `${SITE_ORIGIN}/#faq-q${index + 1}`,
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  } as const

  return (
    <section id="faq" className="py-20 md:py-32 content-visibility-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl mb-4">{t('sectionTitle')}</h2>
          <p className="text-lg text-muted-foreground text-balance">
            {t('sectionDescription')}
          </p>
        </div>

        <div className="mx-auto max-w-3xl">
          <Accordion type="single" collapsible className="w-full">
            {items.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left text-lg font-medium">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-base text-muted-foreground leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* FAQ 区域广告 300x250 */}
          <FaqAdBanner className="mt-8" />
        </div>
      </div>
    </section>
  )
}
