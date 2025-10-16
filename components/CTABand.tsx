'use client';

import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/LanguageContext';

export function CTABand() {
  const { t } = useLanguage();

  return (
    <section id="carriers" className="py-20 md:py-32 bg-primary text-primary-foreground">
      <div className="container text-center">
        <div className="max-w-3xl mx-auto space-y-8">
          <h2 className="text-3xl font-bold tracking-tight font-heading sm:text-4xl md:text-5xl">
            {t.cta.title}
          </h2>
          <p className="text-lg text-primary-foreground/90 max-w-2xl mx-auto">{t.cta.subtitle}</p>
          <div className="flex flex-wrap gap-4 justify-center pt-4">
            <Button size="lg" variant="secondary" className="shadow-lg">
              {t.cta.shipperButton}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-transparent text-primary-foreground border-2 border-primary-foreground hover:bg-primary-foreground hover:text-primary shadow-lg"
            >
              {t.cta.carrierButton}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
