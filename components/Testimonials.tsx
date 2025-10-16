'use client';

import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/lib/LanguageContext';

const logos = [
  { name: 'Company A', url: 'https://placehold.co/160x60/E5E7EB/475569/png?text=Company+A' },
  { name: 'Company B', url: 'https://placehold.co/160x60/E5E7EB/475569/png?text=Company+B' },
  { name: 'Company C', url: 'https://placehold.co/160x60/E5E7EB/475569/png?text=Company+C' },
  { name: 'Company D', url: 'https://placehold.co/160x60/E5E7EB/475569/png?text=Company+D' },
  { name: 'Company E', url: 'https://placehold.co/160x60/E5E7EB/475569/png?text=Company+E' },
];

export function Testimonials() {
  const { t } = useLanguage();

  return (
    <section className="py-20 md:py-32 bg-background">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl font-bold tracking-tight font-heading sm:text-4xl md:text-5xl">
            {t.testimonials.title}
          </h2>
          <p className="max-w-[600px] mx-auto text-lg text-muted-foreground">
            {t.testimonials.subtitle}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-20">
          {t.testimonials.items.map((testimonial: any) => (
            <Card
              key={testimonial.name}
              className="hover:-translate-y-1 transition-transform duration-300"
            >
              <CardContent className="p-6 space-y-4">
                <p className="text-muted-foreground italic">"{testimonial.quote}"</p>
                <div className="flex items-center gap-4">
                  <div className="relative h-12 w-12 overflow-hidden rounded-full">
                    <Image
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-6">
          <p className="text-center text-sm text-muted-foreground uppercase tracking-wider">
            {t.testimonials.logosTitle}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 opacity-60 grayscale">
            {logos.map((logo) => (
              <div key={logo.name} className="relative h-12 w-32">
                <Image src={logo.url} alt={logo.name} fill className="object-contain" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
