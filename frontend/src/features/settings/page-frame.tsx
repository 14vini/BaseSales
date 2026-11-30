import type { ReactNode } from 'react';
import Link from 'next/link';
import { brandConfig, type OperatorRoleId } from '@basesales/backend';
import { logout } from '@/app/actions';
import HalftoneBackground from '@/shared/ui/halftone-background';
import RoleBadge from './role-badge';

type PageFrameProps = {
  active: 'history' | 'settings';
  role: OperatorRoleId;
  operatorName: string;
  title: string;
  subtitle: string;
  children: ReactNode;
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

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
}

export default function PageFrame({
  active,
  role,
  operatorName,
  title,
  subtitle,
  children,
}: PageFrameProps) {
  return (
    <div className="app-canvas min-h-screen w-full font-ui text-ink">
      <HalftoneBackground />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1600px]">
        <aside className="relative z-20 flex w-16 shrink-0 flex-col border-r border-line bg-surface px-2 py-5 sm:w-48 sm:px-3">
          <Link href="/pos" className="mb-6 flex min-w-0 items-center gap-2 px-1 sm:px-2" aria-label={`${brandConfig.logoText} home`}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-field bg-success text-sm font-bold text-on-success">
              {brandConfig.logoText.charAt(0)}
            </span>
            <span className="wordmark hidden truncate text-base text-ink sm:block">{brandConfig.logoText}</span>
          </Link>

          <nav aria-label="Main" className="flex flex-col gap-1">
            {navItems.map((item) => {
              if (item.id === 'settings' && role !== 'ADMIN') return null;
              const selected = active === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-label={item.label}
                  title={item.label}
                  aria-current={selected ? 'page' : undefined}
                  className={`flex items-center justify-center gap-2.5 rounded-field px-2 py-2.5 text-xs transition-colors motion-reduce:transition-none sm:justify-start sm:px-3 sm:text-sm ${
                    selected
                      ? 'bg-success-soft font-semibold text-success'
                      : 'text-ink-soft hover:bg-surface-soft hover:text-ink'
                  }`}
                >
                  {item.icon}
                  <span className="hidden truncate sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto space-y-3 border-t border-line pt-4">
            <div className="flex min-w-0 items-center gap-2 px-1 sm:px-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-success-soft text-[11px] font-bold text-success">
                {initials(operatorName)}
              </span>
              <span className="hidden min-w-0 flex-1 truncate text-xs font-semibold text-ink sm:block">
                {operatorName}
              </span>
              <span className="hidden sm:block"><RoleBadge role={role} /></span>
            </div>
            <form action={logout}>
              <button
                type="submit"
                aria-label="Sign out"
                title="Sign out"
                className="flex w-full items-center justify-center gap-2 rounded-field px-2 py-2 text-[11px] font-semibold text-ink-soft transition-colors hover:bg-surface-soft hover:text-ink motion-reduce:transition-none sm:justify-start sm:px-3"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="h-4 w-4 shrink-0">
                  <path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          </div>
        </aside>

        <div className="min-w-0 flex-1 p-3 sm:p-5 lg:p-7">
          <header className="glass-bar sticky top-3 z-30 mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-shell border border-white/60 bg-white/70 px-5 py-4 shadow-[0_12px_34px_-22px_rgba(0,0,0,0.5)] backdrop-blur-lg backdrop-saturate-150 dark:border-white/10 dark:bg-surface/70 sm:px-7">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
                {brandConfig.storeName}
              </p>
              <h1 className="text-xl font-bold text-ink sm:text-2xl">{title}</h1>
              <p className="mt-0.5 text-xs text-ink-soft">{subtitle}</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <RoleBadge role={role} />
            </div>
          </header>

          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
