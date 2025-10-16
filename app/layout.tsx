import type { Metadata } from 'next';
import { Inter, Sora } from 'next/font/google';
import './globals.css';
import { LanguageProvider } from '@/lib/LanguageContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  weight: ['600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Lojis - Smart Logistics Marketplace',
  description:
    'Connect shippers with verified carriers. Transparent pricing, live tracking, and secure escrow payments for all your shipping needs.',
  keywords: ['logistics', 'shipping', 'freight', 'carriers', 'marketplace', 'Turkey'],
  authors: [{ name: 'Lojis' }],
  openGraph: {
    title: 'Lojis - Smart Logistics Marketplace',
    description:
      'Connect shippers with verified carriers. Transparent pricing, live tracking, and secure escrow payments.',
    url: 'https://lojis.com',
    siteName: 'Lojis',
    images: [
      {
        url: 'https://placehold.co/1200x630/1E40AF/FFFFFF/png?text=Lojis',
        width: 1200,
        height: 630,
        alt: 'Lojis Marketplace',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lojis - Smart Logistics Marketplace',
    description: 'Connect shippers with verified carriers',
    images: ['https://placehold.co/1200x630/1E40AF/FFFFFF/png?text=Lojis'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable}`}>
      <head>
        <link rel="canonical" href="https://lojis.com" />
      </head>
      <body className="font-sans antialiased">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
