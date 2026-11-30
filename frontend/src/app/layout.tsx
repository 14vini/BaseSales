import type { Metadata } from 'next';
import { Cormorant_Garamond, Outfit } from 'next/font/google';
import { brandConfig } from '@basesales/backend';
import './globals.css';

const display = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const elegant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: '300',
  variable: '--font-elegant',
  display: 'swap',
});

export const metadata: Metadata = {
  title: brandConfig.storeName,
  description: brandConfig.tagline,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={brandConfig.locale} className={`${display.variable} ${elegant.variable}`}>
      <body className="min-h-screen bg-page font-ui text-ink antialiased">{children}</body>
    </html>
  );
}
