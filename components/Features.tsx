'use client';

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, MapPin, Users, DollarSign } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

function AnimatedFeatureCard({ children, index }: { children: React.ReactNode; index: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      {children}
    </motion.div>
  );
}

export function Features() {
  const { t } = useLanguage();

  const features = [
    {
      icon: ShieldCheck,
      title: t.features.items[0].title,
      description: t.features.items[0].description,
    },
    {
      icon: MapPin,
      title: t.features.items[1].title,
      description: t.features.items[1].description,
    },
    {
      icon: Users,
      title: t.features.items[2].title,
      description: t.features.items[2].description,
    },
    {
      icon: DollarSign,
      title: t.features.items[3].title,
      description: t.features.items[3].description,
    },
  ];

  return (
    <section id="solutions" className="py-20 md:py-32 bg-muted/20">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl font-bold tracking-tight font-heading sm:text-4xl md:text-5xl">
            {t.features.title}
          </h2>
          <p className="max-w-[700px] mx-auto text-lg text-muted-foreground">
            {t.features.subtitle}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-20">
          {features.map((feature, index) => (
            <AnimatedFeatureCard key={feature.title} index={index}>
              <Card className="h-full hover:-translate-y-1 transition-transform duration-300">
                <CardHeader>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            </AnimatedFeatureCard>
          ))}
        </div>

        <div className="grid gap-10 lg:grid-cols-2 items-center">
          <div className="space-y-6">
            <h3 className="text-2xl font-bold tracking-tight font-heading sm:text-3xl">
              {t.features.modes.title}
            </h3>
            <p className="text-muted-foreground">{t.features.modes.description}</p>
            <div className="flex flex-wrap gap-3">
              {t.features.modes.badges.map((mode: string) => (
                <Badge key={mode} variant="secondary" className="px-4 py-2 text-sm font-medium">
                  {mode}
                </Badge>
              ))}
            </div>
          </div>

          <div className="relative aspect-[16/10] lg:aspect-square">
            <div className="relative h-full w-full overflow-hidden rounded-2xl shadow-lg">
              <Image
                src="https://placehold.co/960x600/0EA5E9/FFFFFF/png?text=Transport+Modes"
                alt={t.features.modes.imageAlt}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
