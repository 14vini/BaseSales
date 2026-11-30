import Link from 'next/link';
import { brandConfig, formatCents, prisma } from '@basesales/backend';
import AppShell from '@/shared/ui/AppShell';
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
    <AppShell active="dashboard" title={brandConfig.storeName}>
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">
            {brandConfig.tagline}
          </p>
          <h1 className="text-3xl font-bold text-ink">{brandConfig.storeName}</h1>
          <p className="max-w-2xl text-sm text-ink-soft">
            White-label POS — branding, currency, categories and payment methods come
            from{' '}
            <code className="rounded-field bg-surface-soft px-1.5 py-0.5 text-ink">
              brand-config.ts
            </code>
            .
          </p>
        </header>

        <section className="flex flex-wrap items-baseline gap-x-10 gap-y-3 border-y border-line py-4 sm:gap-x-16">
          {cards.map((card) => (
            <div key={card.label} className="flex items-baseline gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                {card.label}
              </span>
              <span className="text-base font-semibold text-ink tabular-nums">
                {card.value}
              </span>
            </div>
          ))}
        </section>

        <nav aria-label="Main screens" className="flex flex-wrap gap-3">
          <Link
            href="/pos"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-ink/90"
          >
            Open POS <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-soft"
          >
            Manage products
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-soft"
          >
            Dashboard
          </Link>
        </nav>
      </div>
    </AppShell>
  );
}
