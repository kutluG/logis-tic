'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/lib/LanguageContext';

export function Pricing() {
  const { t } = useLanguage();

  return (
    <section id="pricing" className="py-20 md:py-32 bg-background">
      <div className="container max-w-4xl">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-3xl font-bold tracking-tight font-heading sm:text-4xl md:text-5xl">
            {t.pricing.title}
          </h2>
          <p className="max-w-[600px] mx-auto text-lg text-muted-foreground">
            {t.pricing.subtitle}
          </p>
        </div>

        <Card className="overflow-hidden">
          <CardHeader className="bg-muted/40">
            <CardTitle>{t.pricing.cardTitle}</CardTitle>
            <CardDescription>{t.pricing.cardDescription}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <tbody className="divide-y">
                {t.pricing.rows.map(
                  (row: { label: string; value: string; description: string }) => (
                    <tr key={row.label} className="hover:bg-muted/20 transition-colors">
                      <td className="py-4 px-6 font-medium">{row.label}</td>
                      <td className="py-4 px-6 text-right font-semibold text-primary">
                        {row.value}
                      </td>
                      <td className="py-4 px-6 text-right text-sm text-muted-foreground">
                        {row.description}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <p className="text-sm text-center text-muted-foreground mt-8">
          {t.pricing.disclaimer}{' '}
          <a href={`mailto:${t.pricing.disclaimerLink}`} className="text-primary hover:underline">
            {t.pricing.disclaimerLink}
          </a>{' '}
          {t.pricing.disclaimerEnd}
        </p>
      </div>
    </section>
  );
}
