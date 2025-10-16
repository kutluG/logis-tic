'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useLanguage } from '@/lib/LanguageContext';

export function FAQ() {
  const { t } = useLanguage();

  return (
    <section id="faq" className="py-20 md:py-32 bg-muted/20">
      <div className="container max-w-3xl">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-3xl font-bold tracking-tight font-heading sm:text-4xl md:text-5xl">
            {t.faq.title}
          </h2>
          <p className="text-lg text-muted-foreground">{t.faq.subtitle}</p>
        </div>

        <Accordion type="single" collapsible className="w-full space-y-4">
          {t.faq.items.map((faq: any, index: number) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="bg-background rounded-xl px-6 border shadow-sm"
            >
              <AccordionTrigger className="text-left hover:no-underline">
                <span className="font-semibold">{faq.question}</span>
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
