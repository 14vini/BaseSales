import Link from 'next/link';
import { brandConfig, formatCents, prisma } from '@basesales/backend';
import { requireSession } from '@/shared/session';

export const dynamic = 'force-dynamic';

export default async function Home() {
  await requireSession();
  const [productCount, lowStock, sales, revenue] = await Promise.all([
    prisma.product.count({ where: { active: true } }),
    prisma.product.count({
      where: { active: true, stockQty: { lte: prisma.product.fields.minStockAlert } },
    }),
    prisma.sale.count(),
    prisma.sale.aggregate({ _sum: { totalCents: true } }),
  ]);

  const cards = [
    { label: 'Active products', value: String(productCount) },
    { label: 'Low stock alerts', value: String(lowStock) },
    { label: 'Sales', value: String(sales) },
    { label: 'Revenue', value: formatCents(revenue._sum.totalCents ?? 0) },
  ];

  return (
    <main className="mx-auto max-w-4xl space-y-8 p-6 md:p-10">
      <header className="space-y-1">
        <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">
          {brandConfig.tagline}
        </p>
        <h1 className="text-3xl font-semibold">{brandConfig.storeName}</h1>
        <p className="text-slate-600">
          White-label POS — branding, currency, categories and payment methods come
          from <code className="rounded bg-slate-200 px-1">brand-config.ts</code>.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-1 text-2xl font-semibold">{card.value}</p>
          </div>
        ))}
      </section>

      <nav className="flex flex-wrap gap-3">
        <Link
          href="/pos"
          className="rounded-lg bg-emerald-700 px-5 py-3 font-medium text-white hover:bg-emerald-800"
        >
          Open POS →
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-medium hover:bg-slate-100"
        >
          Manage products
        </Link>
        <Link
          href="/dashboard"
          className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-medium hover:bg-slate-100"
        >
          Dashboard
        </Link>
      </nav>
    </main>
  );
}
