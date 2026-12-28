import Link from 'next/link';
import {
  brandConfig,
  formatCents,
  getCategoryLabel,
  getDailyDashboard,
} from '@basesales/backend';
import AppShell from '@/shared/ui/AppShell';
import Badge from '@/shared/ui/Badge';
import EmptyState from '@/shared/ui/EmptyState';
import Row from '@/shared/ui/Row';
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

  const goalPercent = Math.min(
    100,
    Math.round((data.revenueCents / brandConfig.dailyGoalCents) * 100),
  );

  return (
    <AppShell active="dashboard" title={brandConfig.storeName}>
      <div className="mx-auto max-w-5xl space-y-4">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
          <div className="min-w-0">
            <p className="text-micro text-ink-soft">{brandConfig.storeName}</p>
            <h1 className="mt-1 text-title text-ink">Daily summary</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/pos"
              className="inline-flex h-8 items-center gap-1.5 rounded-field border border-brand bg-brand text-on-brand px-3 text-caption hover:bg-brand-hover transition-colors duration-[var(--motion-hover)] motion-reduce:transition-none"
            >
              Go to POS <span aria-hidden="true">→</span>
            </Link>
            {isAdmin && <ExportButton />}
          </div>
        </header>

        <div
          className={`grid items-start gap-4 ${
            isAdmin ? 'lg:grid-cols-[minmax(0,1fr)_340px]' : ''
          }`}
        >
          <div className="min-w-0 space-y-4">
            <section
              aria-label="Daily metrics"
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-b border-line pb-3"
            >
              <div>
                <p className="text-micro text-ink-soft">Revenue</p>
                <p className="mt-0.5 text-display tabular-nums text-ink">
                  {formatCents(data.revenueCents)}
                </p>
              </div>
              <div className="pl-0 sm:pl-4 sm:border-l sm:border-line">
                <p className="text-micro text-ink-soft">Sales</p>
                <p className="mt-0.5 text-display tabular-nums text-ink">
                  {data.salesCount}
                </p>
              </div>
              <div className="pl-0 sm:pl-4 sm:border-l sm:border-line">
                <p className="text-micro text-ink-soft">Daily goal</p>
                <p className="mt-0.5 flex items-baseline gap-1">
                  <span className="text-title tabular-nums text-brand-ink font-semibold">
                    {goalPercent}%
                  </span>
                  <span className="text-caption text-ink-soft">
                    of {formatCents(brandConfig.dailyGoalCents)}
                  </span>
                </p>
              </div>
            </section>

            <section aria-label="Daily goal progress">
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <span className="text-micro text-ink-soft">Progress to daily goal</span>
                <span className="text-caption tabular-nums text-ink-soft">
                  {formatCents(data.revenueCents)} of{' '}
                  <span className="font-semibold text-ink">
                    {formatCents(brandConfig.dailyGoalCents)}
                  </span>
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Daily goal progress"
                aria-valuenow={goalPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-1.5 w-full overflow-hidden rounded-full bg-surface-soft"
              >
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-500 motion-reduce:transition-none"
                  style={{ width: `${goalPercent}%` }}
                />
              </div>
            </section>
          </div>

          {isAdmin && <CashPanel />}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {isAdmin && (
            <section
              aria-label="Payment methods"
              className="border border-line rounded-field bg-surface shadow-sm px-4 py-2"
            >
              <header className="mb-2 flex items-baseline justify-between gap-2">
                <h2 className="text-micro text-ink-soft">Payment methods</h2>
              </header>
              {data.byPaymentMethod.length === 0 ? (
                <EmptyState
                  title="No payment methods"
                  description="Payment methods come from the brand configuration."
                />
              ) : (
                <div className="-mx-4 [&>div:last-child]:border-b-0">
                  {data.byPaymentMethod.map((method) => (
                    <Row key={method.id} className="justify-between gap-3">
                      <span className="text-body-strong text-ink">{method.label}</span>
                      <span className="flex flex-wrap items-baseline justify-end gap-x-2 gap-y-0.5 text-caption tabular-nums text-ink-soft">
                        <span>
                          {method.count} {method.count === 1 ? 'sale' : 'sales'}
                        </span>
                        <span className="text-body-strong text-ink">
                          {formatCents(method.totalCents)}
                        </span>
                      </span>
                    </Row>
                  ))}
                </div>
              )}
            </section>
          )}

          <section
            aria-label="Low stock"
            className={`border border-line rounded-field bg-surface shadow-sm px-4 py-2 ${
              isAdmin ? '' : 'lg:col-span-2'
            }`}
          >
            <header className="mb-2 flex items-baseline justify-between gap-2">
              <h2 className="text-micro text-ink-soft">Low stock</h2>
              {data.lowStock.length > 0 && (
                <Badge tone="warning">{data.lowStock.length} low</Badge>
              )}
            </header>
            {data.lowStock.length === 0 ? (
              <EmptyState title="No low-stock products." />
            ) : (
              <div className="-mx-4 [&>div:last-child]:border-b-0">
                {data.lowStock.map((product) => (
                  <Row key={product.id} className="justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block truncate text-body-strong text-ink">
                        {product.name}
                      </span>
                      <span className="text-caption text-ink-soft">
                        {getCategoryLabel(product.category)}
                      </span>
                    </span>
                    <Badge
                      tone={product.stockQty === 0 ? 'danger' : 'warning'}
                      className="shrink-0 tabular-nums"
                    >
                      {product.stockQty} / {product.minStockAlert}
                    </Badge>
                  </Row>
                ))}
              </div>
            )}
          </section>
        </div>

        <LiveSales initialSales={recentSales} />
        <LoyaltyPanel />

        <footer
          aria-label="Daily totals"
          className="mt-6 border-t border-line pt-4 flex flex-wrap items-baseline justify-between gap-6"
        >
          <div className="flex items-baseline gap-1.5">
            <p className="text-micro text-ink-soft font-semibold uppercase tracking-wider">
              Total revenue
            </p>
            <p className="text-title tabular-nums text-brand-ink font-semibold">
              {formatCents(data.revenueCents)}
            </p>
          </div>
          <div className="flex items-baseline gap-1.5">
            <p className="text-micro text-ink-soft font-semibold uppercase tracking-wider">
              Total sales
            </p>
            <p className="text-title tabular-nums text-brand-ink font-semibold">
              {data.salesCount}
            </p>
          </div>
        </footer>
      </div>
    </AppShell>
  );
}
