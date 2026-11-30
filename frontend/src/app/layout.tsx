import type { Metadata } from 'next';
import Link from 'next/link';
import { Cormorant_Garamond, Outfit } from 'next/font/google';
import { brandConfig } from '@basesales/backend';
import { logout } from '@/app/actions';
import { getSession } from '@/shared/session';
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

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();

  return (
    <html lang={brandConfig.locale} className={`${display.variable} ${elegant.variable}`}>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {session && (
          <header className="border-b bg-white">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3 text-sm">
              <div className="flex items-center gap-4">
                <Link href="/" className="font-medium hover:underline">
                  {brandConfig.storeName}
                </Link>
                <Link href="/dashboard" className="text-slate-600 hover:underline">
                  Dashboard
                </Link>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-slate-500">{session.subject}</span>
                <form action={logout}>
                  <button type="submit" className="text-slate-600 hover:underline">
                    Sign out
                  </button>
                </form>
              </div>
            </div>
          </header>
        )}
        {children}
      </body>
    </html>
  );
}
