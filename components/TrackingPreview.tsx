'use client';

import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

export function TrackingPreview() {
  const { t } = useLanguage();

  return (
    <section id="tracking" className="py-20 md:py-32 bg-muted/20">
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-2 items-center">
          <div className="order-2 lg:order-1">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-2xl border-8 border-muted">
              <Image
                src="https://placehold.co/960x720/F8FAFC/1E40AF/png?text=Tracking+Dashboard"
                alt={t.tracking.imageAlt}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>

          <div className="space-y-6 order-1 lg:order-2">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold tracking-tight font-heading sm:text-4xl">
                {t.tracking.title}
              </h2>
              <p className="text-lg text-muted-foreground">{t.tracking.subtitle}</p>
            </div>

            <ul className="space-y-3">
              {t.tracking.features.map((feature: string) => (
                <li key={feature} className="flex gap-3">
                  <CheckCircle2 className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
