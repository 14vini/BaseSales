import Link from 'next/link';
import {
  brandConfig,
  formatCents,
  getCategoryLabel,
  getDailyDashboard,
  getPaymentMethodLabel,
} from '@basesales/backend';
import { requireSession } from '@/shared/session';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  await requireSession();
  const data = await getDailyDashboard();
  const recentSales = [...data.recentSales]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 10);

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6 md:p-10">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">
            {brandConfig.storeName}
          </p>
          <h1 className="text-2xl font-semibold">Resumo do dia</h1>
          <p className="text-sm text-slate-500">Daily summary</p>
        </div>
        <Link href="/pos" className="rounded-lg border bg-white px-4 py-2 hover:bg-slate-100">
          Go to POS →
        </Link>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Revenue</p>
          <p className="mt-1 text-2xl font-semibold">{formatCents(data.revenueCents)}</p>
        </div>
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Sales</p>
          <p className="mt-1 text-2xl font-semibold">{data.salesCount}</p>
        </div>
      </section>

      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Payment methods</h2>
        <ul className="divide-y text-sm">
          {data.byPaymentMethod.map((method) => (
            <li key={method.id} className="flex items-center justify-between gap-3 py-2">
              <span>{method.label}</span>
              <span className="text-slate-600">
                {method.count} sale(s) · {formatCents(method.totalCents)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Low stock</h2>
        {data.lowStock.length === 0 ? (
          <p className="text-sm text-slate-500">No low-stock products.</p>
        ) : (
          <ul className="divide-y text-sm">
            {data.lowStock.map((product) => (
              <li key={product.id} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span className="font-medium">{product.name}</span>
                  <span className="text-slate-500"> · {getCategoryLabel(product.category)}</span>
                </span>
                <span className="shrink-0 rounded bg-red-50 px-2 py-1 font-medium text-red-700">
                  {product.stockQty} / {product.minStockAlert}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Recent sales</h2>
        {recentSales.length === 0 ? (
          <p className="text-sm text-slate-500">No sales today yet.</p>
        ) : (
          <ul className="divide-y text-sm">
            {recentSales.map((sale) => (
              <li key={sale.id} className="space-y-1 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-emerald-700">
                    {new Date(sale.createdAt).toLocaleTimeString()}
                  </span>
                  <span>{formatCents(sale.totalCents)}</span>
                </div>
                <p className="text-slate-500">{getPaymentMethodLabel(sale.paymentMethod)}</p>
                <ul>
                  {sale.items.map((item, index) => (
                    <li key={`${sale.id}-${index}`}>
                      {item.quantity} × {item.name}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
