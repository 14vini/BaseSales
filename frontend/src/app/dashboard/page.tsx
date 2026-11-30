import Link from 'next/link';
import {
  brandConfig,
  formatCents,
  getCategoryLabel,
  getDailyDashboard,
} from '@basesales/backend';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import { requireSession } from '@/shared/session';
import LiveSales from '@/features/dashboard/live-sales';
import LoyaltyPanel from '@/features/dashboard/loyalty-panel';
import CashPanel from './cash-panel';
import ExportButton from './export-button';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await requireSession();
  const isAdmin = session.role === 'ADMIN';
  const data = await getDailyDashboard();
  const recentSales = [...data.recentSales]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 10);

  const labelClass =
    'text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft';
  const goalPercent = Math.min(
    100,
    Math.round((data.revenueCents / brandConfig.dailyGoalCents) * 100),
  );

  return (
    <AppShell active="dashboard" title={brandConfig.storeName}>
      <div className="mx-auto max-w-5xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0 space-y-1">
            <p className={labelClass}>{brandConfig.storeName}</p>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">Resumo do dia</h1>
            <p className="text-sm text-ink-soft">Daily summary</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/pos"
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-soft"
            >
              Go to POS <span aria-hidden="true">→</span>
            </Link>
            {isAdmin && <ExportButton />}
          </div>
        </header>

        {isAdmin && (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-5">
            <section
              aria-label="Daily metrics"
              className="grid grid-cols-1 divide-y divide-line border-y border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0"
            >
              <div className="space-y-1 py-4 sm:pr-8">
                <span className={labelClass}>Revenue</span>
                <span className="block text-xl font-semibold tabular-nums text-ink sm:text-2xl">
                  {formatCents(data.revenueCents)}
                </span>
              </div>
              <div className="space-y-1 py-4 sm:pl-8">
                <span className={labelClass}>Sales</span>
                <span className="block text-xl font-semibold tabular-nums text-ink sm:text-2xl">
                  {data.salesCount}
                </span>
              </div>
            </section>

            <section
              aria-label="Daily goal"
              className="border-y border-line py-4"
            >
              <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                <div>
                  <span className={labelClass}>Daily goal</span>
                  <p className="mt-1 text-3xl font-bold tabular-nums text-ink">
                    {goalPercent}%
                  </p>
                </div>
                <p className="text-sm font-medium tabular-nums text-ink-soft">
                  {formatCents(data.revenueCents)} of{' '}
                  <span className="font-semibold text-ink">
                    {formatCents(brandConfig.dailyGoalCents)}
                  </span>
                </p>
              </div>
              <div
                role="progressbar"
                aria-label="Daily goal progress"
                aria-valuenow={goalPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-surface-soft"
              >
                <div
                  className="h-full rounded-full bg-success transition-[width] duration-500"
                  style={{ width: `${goalPercent}%` }}
                />
              </div>
            </section>
          </div>

          <CashPanel />
        </div>
        )}

        <section aria-label="Daily details" className="rounded-tile border border-line bg-surface p-4 sm:p-5">
          <div className="grid gap-y-5 lg:grid-cols-2 lg:gap-x-8">
            {isAdmin && (
            <div className="min-w-0 lg:border-r lg:border-line lg:pr-8">
              <header className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className={labelClass}>Payment methods</h2>
                <span className="text-[11px] tabular-nums text-ink-soft">
                  {data.byPaymentMethod.length} methods
                </span>
              </header>
              {data.byPaymentMethod.length === 0 ? (
                <EmptyState
                  title="No payment methods"
                  description="Payment methods come from the brand configuration."
                />
              ) : (
                <ul className="divide-y divide-line text-[13px]">
                  {data.byPaymentMethod.map((method) => (
                    <li
                      key={method.id}
                      className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5"
                    >
                      <span className="font-semibold text-ink">{method.label}</span>
                      <span className="text-[11px] tabular-nums text-ink-soft">
                        {method.count} sale(s) ·{' '}
                        <span className="font-semibold text-ink">
                          {formatCents(method.totalCents)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            )}

            <div className="min-w-0">
              <header className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className={labelClass}>Low stock</h2>
                <span className="text-[11px] tabular-nums text-ink-soft">
                  {data.lowStock.length} item(s)
                </span>
              </header>
              {data.lowStock.length === 0 ? (
                <EmptyState title="No low-stock products." />
              ) : (
                <ul className="divide-y divide-line text-[13px]">
                  {data.lowStock.map((product) => (
                    <li
                      key={product.id}
                      className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5"
                    >
                      <span className="min-w-0">
                        <span className="font-semibold text-ink">{product.name}</span>
                        <span className="text-[11px] text-ink-soft">
                          {' '}· {getCategoryLabel(product.category)}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold tabular-nums text-ink">
                        {product.stockQty} / {product.minStockAlert}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <LiveSales initialSales={recentSales} />

          <LoyaltyPanel />
        </section>
      </div>
    </AppShell>
  );
}
