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

const themeScript = `(function(){var t=null;try{t=localStorage.getItem("basesales-theme")}catch(e){}var d=t==="dark"||(t!=="light"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light"})()`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang={brandConfig.locale}
      data-theme="light"
      suppressHydrationWarning
      className={`${display.variable} ${elegant.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-page font-ui text-ink antialiased">{children}</body>
    </html>
  );
}
