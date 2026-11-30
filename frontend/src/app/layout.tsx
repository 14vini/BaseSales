import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import { brandConfig } from '@basesales/backend';
import './globals.css';

const display = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: brandConfig.storeName,
  description: brandConfig.tagline,
};

/* Light is the default. Only an explicit prior choice in localStorage can
   switch to dark; the OS preference is deliberately not consulted. */
const themeScript = `(function(){var t=null;try{t=localStorage.getItem("basesales-theme")}catch(e){}document.documentElement.dataset.theme=t==="dark"?"dark":"light"})()`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang={brandConfig.locale}
      data-theme="light"
      suppressHydrationWarning
      className={`${display.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-page font-ui text-ink antialiased">{children}</body>
    </html>
  );
}
