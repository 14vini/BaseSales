import type { ReactNode } from 'react';
import Link from 'next/link';
import { logout } from '@/app/actions';
import OfflineBadge from '@/features/offline/offline-badge';
import ThemeToggle from '@/features/theme/theme-toggle';
import HalftoneBand from './halftone-background';

type AppShellProps = {
  children: ReactNode;
  active:
    | 'pos'
    | 'tables'
    | 'delivery'
    | 'products'
    | 'dashboard'
    | 'history'
    | 'settings';
  search?: ReactNode;
  title?: string;
};

const navItems = [
  {
    id: 'pos',
    href: '/pos',
    label: 'POS',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-4 w-4 shrink-0">
        <path d="M4 8h16l-1.3 12H5.3L4 8Z" strokeLinejoin="round" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'tables',
    href: '/tables',
    label: 'Tables',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-4 w-4 shrink-0">
        <rect x="3" y="4" width="18" height="16" rx="2" strokeLinejoin="round" />
        <path d="M3 10h18M10 10v10" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'delivery',
    href: '/delivery',
    label: 'Delivery',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-4 w-4 shrink-0">
        <path d="M3 6h11v11H3V6ZM14 9h4l3 3v5h-7V9Z" strokeLinejoin="round" />
        <circle cx="7" cy="19" r="1.8" />
        <circle cx="17" cy="19" r="1.8" />
      </svg>
    ),
  },
  {
    id: 'products',
    href: '/products',
    label: 'Products',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-4 w-4 shrink-0">
        <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" strokeLinejoin="round" />
        <path d="m4 7.5 8 4.5 8-4.5M12 12v9" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'dashboard',
    href: '/dashboard',
    label: 'Dashboard',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-4 w-4 shrink-0">
        <path d="M4 20h16M7 20v-6M12 20V5M17 20v-9" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'history',
    href: '/history',
    label: 'Sales history',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-4 w-4 shrink-0">
        <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" strokeLinejoin="round" />
        <path d="M9 8h6M9 12h6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'settings',
    href: '/settings',
    label: 'Settings',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-4 w-4 shrink-0">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.1 2.1-.06-.06A1.7 1.7 0 0 0 16 18.7a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21H9.4v-.6a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.88.34l-.06.06-2.1-2.1.06-.06A1.7 1.7 0 0 0 4.7 16a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H3V9.4h.6a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.34-1.88L5.2 6.36l2.1-2.1.06.06A1.7 1.7 0 0 0 9.4 4.7h.6a1.7 1.7 0 0 0 1-1.6V3h2.6v.6a1.7 1.7 0 0 0 1.1 1.6 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.1 2.1-.06.06A1.7 1.7 0 0 0 18.7 9.4v.6a1.7 1.7 0 0 0 1.6 1H21v2.6h-.6a1.7 1.7 0 0 0-1 1Z" strokeLinejoin="round" />
      </svg>
    ),
  },
] as const;

export default function AppShell({ children, active, search }: AppShellProps) {
  return (
    <div className="app-canvas min-h-screen w-full font-ui text-ink">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0">
        <HalftoneBand />
      </div>
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1600px]">
        <div
          aria-hidden="true"
          className="rail-glow pointer-events-none absolute left-2 top-[14vh] z-0 h-[68vh] w-12 rounded-rail sm:left-5 sm:w-36"
        />
        <aside className="relative z-20 flex w-16 shrink-0 flex-col rounded-r-rail bg-rail px-2 py-6 text-white shadow-[10px_0_34px_-12px_rgba(38,28,18,0.55)] sm:w-44 sm:px-3">
          <div aria-hidden="true" className="mb-10 flex flex-col gap-1.5 px-1.5 sm:px-3">
            <span className="h-0.5 w-6 rounded-full bg-white/70 sm:w-7" />
            <span className="h-0.5 w-4 rounded-full bg-white/40 sm:w-5" />
          </div>
          <nav aria-label="Main" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const selected = active === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-label={item.label}
                  title={item.label}
                  aria-current={selected ? 'page' : undefined}
                  className={`flex items-center justify-center gap-2.5 rounded-field px-2 py-2.5 text-xs transition-colors sm:justify-start sm:px-3 sm:text-sm ${
                    selected
                      ? 'bg-white font-semibold text-ink dark:bg-surface-soft'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span className="hidden truncate sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto flex flex-col gap-1.5 border-t border-white/10 pt-3">
            <OfflineBadge />
            <Link
              href="/order"
              aria-label="Order ahead"
              title="Order ahead"
              className="flex items-center justify-center gap-2 rounded-field px-2 py-2 text-[11px] font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white motion-reduce:transition-none sm:justify-start sm:px-3"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="h-3.5 w-3.5 shrink-0">
                <path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="hidden truncate sm:inline">Order ahead</span>
            </Link>
            <div className="[&>button]:rounded-field [&>button]:border-white/20 [&>button]:bg-white/10 [&>button]:text-white [&>button]:hover:bg-white/20">
              <ThemeToggle />
            </div>
            <form action={logout}>
              <button
                type="submit"
                aria-label="Sign out"
                title="Sign out"
                className="flex w-full items-center justify-center gap-2 rounded-field px-2 py-2 text-[11px] font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white motion-reduce:transition-none sm:justify-start sm:px-3"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="h-3.5 w-3.5 shrink-0">
                  <path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="hidden truncate sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        </aside>

        <div className="min-w-0 flex-1 px-3 pb-3 sm:px-5 sm:pb-5 lg:px-7 lg:pb-7">
          <div aria-hidden="true" className="h-[var(--halftone-band-height)]" />

          {search && (
            <div className="app-shell-search-over-band sticky top-0 z-30 mb-5 rounded-full border border-line/70 bg-surface/85 p-1 shadow-soft backdrop-blur-lg [&>label]:rounded-full [&>label]:border-0 [&>label]:bg-transparent [&>label]:shadow-none">
              {search}
            </div>
          )}

          <main className={`relative ${search ? 'app-shell-after-band' : ''}`}>{children}</main>
        </div>
      </div>
    </div>
  );
}
