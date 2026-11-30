import Link from 'next/link';
import {
  brandConfig,
  formatCents,
  getCategoryLabel,
  getDailyDashboard,
  getPaymentMethodLabel,
} from '@basesales/backend';
import AppShell from '@/shared/ui/AppShell';
import EmptyState from '@/shared/ui/EmptyState';
import { requireSession } from '@/shared/session';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  await requireSession();
  const data = await getDailyDashboard();
  const recentSales = [...data.recentSales]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 10);

  return (
    <AppShell active="dashboard" title={brandConfig.storeName}>
      <div className="mx-auto max-w-5xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">
              {brandConfig.storeName}
            </p>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">Resumo do dia</h1>
            <p className="text-sm text-ink-soft">Daily summary</p>
          </div>
          <Link
            href="/pos"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink shadow-soft transition-colors hover:bg-surface-soft"
          >
            Go to POS <span aria-hidden="true">→</span>
          </Link>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-card border border-line bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-ink-soft">Revenue</p>
              <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-accent-soft text-stock">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                  <path d="M12 3v18M16 7.5c0-1.7-1.8-2.5-4-2.5s-4 .8-4 2.5 1.8 2.3 4 2.8 4 1.1 4 2.9-1.8 2.8-4 2.8-4-1-4-2.8" strokeLinecap="round" />
                </svg>
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-ink">
              {formatCents(data.revenueCents)}
            </p>
          </article>
          <article className="rounded-card border border-line bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-ink-soft">Sales</p>
              <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-accent-soft text-stock">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
                  <path d="M5 4h14v16l-3-2-2 2-2-2-2 2-2-2-3 2V4Z" strokeLinejoin="round" />
                  <path d="M9 9h6" strokeLinecap="round" />
                </svg>
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-ink">{data.salesCount}</p>
          </article>
        </section>

        <div className="grid gap-5 lg:grid-cols-2">
          <section className="h-fit rounded-card border border-line bg-surface p-5 shadow-card">
            <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-ink">Payment methods</h2>
              <span className="text-xs text-ink-soft">
                {data.byPaymentMethod.length} methods
              </span>
            </header>
            {data.byPaymentMethod.length === 0 ? (
              <EmptyState
                title="No payment methods"
                description="Payment methods come from the brand configuration."
              />
            ) : (
              <ul className="divide-y divide-line text-sm">
                {data.byPaymentMethod.map((method) => (
                  <li
                    key={method.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <span className="font-medium text-ink">{method.label}</span>
                    <span className="text-ink-soft">
                      {method.count} sale(s) ·{' '}
                      <span className="font-semibold text-ink">
                        {formatCents(method.totalCents)}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="h-fit rounded-card border border-line bg-surface p-5 shadow-card">
            <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-ink">Low stock</h2>
              <span className="text-xs text-ink-soft">{data.lowStock.length} item(s)</span>
            </header>
            {data.lowStock.length === 0 ? (
              <EmptyState title="No low-stock products." />
            ) : (
              <ul className="divide-y divide-line text-sm">
                {data.lowStock.map((product) => (
                  <li
                    key={product.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <span className="min-w-0">
                      <span className="font-medium text-ink">{product.name}</span>
                      <span className="text-ink-soft">
                        {' '}
                        · {getCategoryLabel(product.category)}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-stock">
                      {product.stockQty} / {product.minStockAlert}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="rounded-card border border-line bg-surface p-5 shadow-card">
          <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-ink">Recent sales</h2>
            <span className="text-xs text-ink-soft">{recentSales.length} sale(s)</span>
          </header>
          {recentSales.length === 0 ? (
            <EmptyState title="No sales today yet." />
          ) : (
            <ul className="space-y-3">
              {recentSales.map((sale) => (
                <li
                  key={sale.id}
                  className="rounded-tile border border-line bg-surface-soft p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-ink shadow-soft">
                      {new Date(sale.createdAt).toLocaleTimeString()}
                    </span>
                    <span className="font-bold text-ink">
                      {formatCents(sale.totalCents)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-ink-soft">
                    {getPaymentMethodLabel(sale.paymentMethod)}
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {sale.items.map((item, index) => (
                      <li
                        key={`${sale.id}-${index}`}
                        className="rounded-full bg-surface px-2.5 py-1 text-xs text-ink-soft"
                      >
                        {item.quantity} × {item.name}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
