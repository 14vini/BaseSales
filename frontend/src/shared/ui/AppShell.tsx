import type { ReactNode } from 'react';
import Link from 'next/link';
import { logout } from '@/app/actions';
import IconButton from './IconButton';
import SearchField from './SearchField';

type AppShellProps = {
  children: ReactNode;
  active: 'pos' | 'products' | 'dashboard';
  search?: ReactNode;
  title?: string;
};

const navItems = [
  { id: 'pos', href: '/pos', label: 'POS' },
  { id: 'products', href: '/products', label: 'Products' },
  { id: 'dashboard', href: '/dashboard', label: 'Dashboard' },
] as const;

export default function AppShell({
  children,
  active,
  search,
  title = 'BaseSales',
}: AppShellProps) {
  return (
    <div className="app-canvas min-h-screen w-full font-ui text-ink">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="z-10 flex w-36 shrink-0 flex-col rounded-r-rail bg-ink px-3 py-6 text-white shadow-soft sm:w-44">
          <div aria-hidden="true" className="mb-10 flex flex-col gap-1.5 px-3">
            <span className="h-0.5 w-7 rounded-full bg-white/70" />
            <span className="h-0.5 w-5 rounded-full bg-white/40" />
          </div>
          <nav aria-label="Main" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const selected = active === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={selected ? 'page' : undefined}
                  className={`flex items-center gap-2.5 rounded-field px-3 py-2.5 text-sm transition-colors ${
                    selected
                      ? 'bg-accent font-semibold text-ink'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 rounded-full ${selected ? 'bg-ink' : 'bg-white/40'}`}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0 flex-1 p-3 sm:p-5 lg:p-7">
          <div className="flex min-h-[calc(100vh-1.5rem)] flex-col overflow-hidden rounded-shell border border-line bg-surface shadow-card sm:min-h-[calc(100vh-2.5rem)] lg:min-h-[calc(100vh-3.5rem)]">
            <header className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4 sm:px-7">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-field bg-accent text-sm font-bold text-ink">
                  {title.charAt(0)}
                </span>
                <span className="wordmark text-lg text-ink">{title}</span>
              </div>

              <div className="order-3 w-full sm:order-none sm:mx-auto sm:w-auto sm:max-w-xl sm:flex-1">
                {search ?? <SearchField />}
              </div>

              <div className="ml-auto flex items-center gap-2">
                <IconButton label="Orders">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" strokeLinejoin="round" />
                    <path d="M9 8h6M9 12h6" strokeLinecap="round" />
                  </svg>
                </IconButton>
                <IconButton label="Reports">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                    <path d="M4 19h16M7 19v-6M12 19V6M17 19v-9" strokeLinecap="round" />
                  </svg>
                </IconButton>
                <IconButton label="Settings">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" strokeLinecap="round" />
                  </svg>
                </IconButton>
                <div className="ml-2 flex items-center gap-2 border-l border-line pl-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-page-deep text-xs font-bold text-ink">
                    CA
                  </span>
                  <div className="hidden sm:block">
                    <span className="block text-sm font-medium leading-tight text-ink">Cashier</span>
                    <form action={logout}>
                      <button
                        type="submit"
                        className="text-xs text-ink-soft hover:text-ink hover:underline"
                      >
                        Sign out
                      </button>
                    </form>
                  </div>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5 text-ink-soft" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </header>

            <main className="flex-1 p-5 sm:p-7">{children}</main>
          </div>
        </div>
      </div>
    </div>
  );
}
