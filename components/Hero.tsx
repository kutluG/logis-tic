'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, Lock, Award } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

const fadeUpVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

export function Hero() {
  const [activeTab, setActiveTab] = useState('shippers');
  const { t } = useLanguage();

  return (
    <section
      id="hero"
      className="relative min-h-[600px] overflow-hidden bg-gradient-to-b from-background to-muted/20 py-20 md:py-28"
    >
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 items-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUpVariants}
            className="flex flex-col space-y-6"
          >
            <Tabs
              defaultValue="shippers"
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-fit"
            >
              <TabsList>
                <TabsTrigger value="shippers">{t.hero.tabs.shippers}</TabsTrigger>
                <TabsTrigger value="carriers">{t.hero.tabs.carriers}</TabsTrigger>
              </TabsList>

              <TabsContent value="shippers" className="mt-8 space-y-6">
                <div className="space-y-4">
                  <h1 className="text-4xl font-bold tracking-tight font-heading sm:text-5xl md:text-6xl">
                    {t.hero.shippers.title} <br className="hidden sm:inline" />
                    <span className="text-primary">{t.hero.shippers.titleHighlight}</span>
                  </h1>
                  <p className="max-w-[600px] text-lg text-muted-foreground md:text-xl">
                    {t.hero.shippers.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap gap-4">
                  <Button size="lg" className="shadow-lg">
                    {t.hero.shippers.primaryCta}
                  </Button>
                  <Button size="lg" variant="outline">
                    {t.hero.shippers.secondaryCta}
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="carriers" className="mt-8 space-y-6">
                <div className="space-y-4">
                  <h1 className="text-4xl font-bold tracking-tight font-heading sm:text-5xl md:text-6xl">
                    {t.hero.carriers.title} <br className="hidden sm:inline" />
                    <span className="text-primary">{t.hero.carriers.titleHighlight}</span>
                  </h1>
                  <p className="max-w-[600px] text-lg text-muted-foreground md:text-xl">
                    {t.hero.carriers.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap gap-4">
                  <Button size="lg" className="shadow-lg">
                    {t.hero.carriers.primaryCta}
                  </Button>
                  <Button size="lg" variant="outline">
                    {t.hero.carriers.secondaryCta}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex flex-wrap gap-4 pt-4">
              <Badge variant="secondary" className="px-4 py-2 gap-2">
                <ShieldCheck className="h-4 w-4" />
                {t.hero.badges.kvkk}
              </Badge>
              <Badge variant="secondary" className="px-4 py-2 gap-2">
                <Lock className="h-4 w-4" />
                {t.hero.badges.pci}
              </Badge>
              <Badge variant="secondary" className="px-4 py-2 gap-2">
                <Award className="h-4 w-4" />
                {t.hero.badges.ssl}
              </Badge>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative aspect-[2/1] lg:aspect-square"
          >
            <div className="relative h-full w-full overflow-hidden rounded-2xl shadow-2xl">
              <Image
                src="https://placehold.co/1440x720/1E40AF/FFFFFF/png?text=Lojis+Dashboard"
                alt={t.hero.imageAlt}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
