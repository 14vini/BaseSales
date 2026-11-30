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

const compactSection = '[&>div]:mt-2 [&>div]:pt-2 [&>div>header]:mb-1 [&_li]:py-1';
const compactSale =
  '[&_li.category-enter]:flex [&_li.category-enter]:flex-wrap [&_li.category-enter]:items-baseline [&_li.category-enter]:gap-x-2 [&_li.category-enter>div]:min-w-0 [&_li.category-enter>div]:flex-1 [&_li.category-enter>p]:ml-0 [&_li.category-enter>p]:mt-0 [&_li.category-enter>ul]:ml-0 [&_li.category-enter>ul]:mt-0 [&_li.category-enter>ul>li]:mr-2 [&_li.category-enter>ul>li]:py-0';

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
      <div className="mx-auto max-w-5xl space-y-3">
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line pb-2.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <p className={labelClass}>{brandConfig.storeName}</p>
              <h1 className="text-xl font-bold leading-tight text-ink sm:text-2xl">
                Resumo do dia
              </h1>
              <p className="text-xs text-ink-soft">Daily summary</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/pos"
              className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs font-semibold text-ink transition-colors hover:bg-surface-soft motion-reduce:transition-none"
            >
              Go to POS <span aria-hidden="true">→</span>
            </Link>
            {isAdmin && <ExportButton />}
          </div>
        </header>

        {isAdmin && (
          <div className="grid items-start gap-x-6 gap-y-3 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-3">
              <section
                aria-label="Daily metrics"
                className="grid grid-cols-1 divide-y divide-line border-b border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0"
              >
                <div className="space-y-0.5 py-2 sm:pr-6">
                  <span className={labelClass}>Revenue</span>
                  <span className="block text-lg font-semibold tabular-nums text-ink sm:text-xl">
                    {formatCents(data.revenueCents)}
                  </span>
                </div>
                <div className="space-y-0.5 py-2 sm:pl-6">
                  <span className={labelClass}>Sales</span>
                  <span className="block text-lg font-semibold tabular-nums text-ink sm:text-xl">
                    {data.salesCount}
                  </span>
                </div>
              </section>

              <section aria-label="Daily goal" className="border-b border-line pb-2">
                <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <span className={labelClass}>Daily goal</span>
                    <span className="text-2xl font-bold tabular-nums text-ink">
                      {goalPercent}%
                    </span>
                  </div>
                  <p className="text-xs font-medium tabular-nums text-ink-soft">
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
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-soft"
                >
                  <div
                    className="h-full rounded-full bg-success transition-[width] duration-500 motion-reduce:transition-none"
                    style={{ width: `${goalPercent}%` }}
                  />
                </div>
              </section>
            </div>

            <div className="[&>section]:p-3 [&>section>header]:mb-2 [&>section>p]:mt-1">
              <CashPanel />
            </div>
          </div>
        )}

        <section aria-label="Daily details" className="min-w-0">
          <div className="grid gap-x-8 gap-y-3 lg:grid-cols-2">
            {isAdmin && (
              <div className="min-w-0 lg:border-r lg:border-line lg:pr-6">
                <header className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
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
                        className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5"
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
              <header className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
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
                      className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5"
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

          <div className={`${compactSection} ${compactSale}`}>
            <LiveSales initialSales={recentSales} />
          </div>

          <div className={compactSection}>
            <LoyaltyPanel />
          </div>
        </section>
      </div>
    </AppShell>
  );
}
