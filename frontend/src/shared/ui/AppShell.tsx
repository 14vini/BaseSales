import type { ReactNode } from 'react';
import Link from 'next/link';
import { logout } from '@/app/actions';
import OfflineBadge from '@/features/offline/offline-badge';
import ThemeToggle from '@/features/theme/theme-toggle';

type AppShellProps = {
  children: ReactNode;
  active: 'pos' | 'tables' | 'delivery' | 'products' | 'dashboard';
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
] as const;

export default function AppShell({
  children,
  active,
  search,
  title = 'BaseSales',
}: AppShellProps) {
  return (
    <div className="app-canvas min-h-screen w-full font-ui text-ink">
      <div className="relative mx-auto flex min-h-screen w-full max-w-[1600px]">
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
        </aside>

        <div className="min-w-0 flex-1 p-3 sm:p-5 lg:p-7">
          <header className="glass-bar sticky top-3 z-30 mb-5 flex flex-wrap items-center gap-3 rounded-shell border border-white/60 bg-white/70 px-5 py-4 shadow-[0_12px_34px_-22px_rgba(0,0,0,0.5)] backdrop-blur-lg backdrop-saturate-150 dark:border-white/10 dark:bg-surface/70 sm:px-7">
            <Link href="/" className="flex items-center gap-2.5" aria-label="Home">
              <span className="grid h-8 w-8 place-items-center rounded-field bg-ink text-sm font-bold text-white dark:bg-surface-soft dark:text-ink">
                {title.charAt(0)}
              </span>
              <span className="wordmark text-lg text-ink">{title}</span>
            </Link>

            {search && (
              <div className="order-3 w-full sm:order-none sm:mx-auto sm:w-auto sm:max-w-xl sm:flex-1">
                {search}
              </div>
            )}

            <div className="ml-auto flex items-center gap-2">
              <OfflineBadge />
              <Link
                href="/dashboard"
                aria-label="Orders"
                title="Orders"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition duration-200 hover:scale-105 hover:rotate-3 hover:bg-surface-soft hover:text-ink active:scale-95 motion-reduce:transform-none"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                  <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" strokeLinejoin="round" />
                  <path d="M9 8h6M9 12h6" strokeLinecap="round" />
                </svg>
              </Link>
              <Link
                href="/dashboard"
                aria-label="Reports"
                title="Reports"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition duration-200 hover:scale-105 hover:rotate-3 hover:bg-surface-soft hover:text-ink active:scale-95 motion-reduce:transform-none"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                  <path d="M4 19h16M7 19v-6M12 19V6M17 19v-9" strokeLinecap="round" />
                </svg>
              </Link>
              <Link
                href="/order"
                className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink-soft transition duration-200 hover:bg-surface-soft hover:text-ink md:inline-flex"
              >
                Order ahead <span aria-hidden="true">↗</span>
              </Link>
              <ThemeToggle />
              <div className="ml-2 flex items-center gap-2 border-l border-line pl-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-page-deep text-xs font-bold text-ink">
                  CA
                </span>
                <div className="hidden sm:block">
                  <span className="block text-sm font-medium leading-tight text-ink">Cashier</span>
                </div>
                <form action={logout}>
                  <button
                    type="submit"
                    aria-label="Sign out"
                    title="Sign out"
                    className="flex h-9 w-9 items-center justify-center rounded-field text-ink-soft transition duration-200 hover:scale-105 hover:rotate-3 hover:bg-surface-soft hover:text-ink active:scale-95 motion-reduce:transform-none sm:h-auto sm:w-auto sm:gap-1 sm:px-1"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                      <path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="hidden text-xs sm:inline">Sign out</span>
                  </button>
                </form>
              </div>
            </div>
          </header>

          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
