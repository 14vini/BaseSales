import Link from 'next/link';
import { brandConfig, formatCents, prisma } from '@basesales/backend';
import AppShell from '@/shared/ui/AppShell';
import Panel from '@/shared/ui/Panel';
import { requireSession } from '@/shared/session';

export const dynamic = 'force-dynamic';

const linkBase =
  'inline-flex h-10 items-center rounded-field px-4 text-body-strong transition-colors duration-[var(--motion-hover)] focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 motion-reduce:transition-none';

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
        <header className="space-y-1.5 border-b border-line pb-4">
          <p className="text-micro text-ink-soft">{brandConfig.tagline}</p>
          <h1 className="text-title text-ink sm:text-display">{brandConfig.storeName}</h1>
          <p className="max-w-2xl text-caption text-ink-soft">
            White-label POS. Branding, currency, categories and payment methods come from{' '}
            <code className="rounded-field bg-surface-soft px-1.5 py-0.5 text-ink">
              brand-config.ts
            </code>
            .
          </p>
        </header>

        <section aria-label="Store metrics" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {cards.map((card) => (
            <Panel key={card.label} className="min-w-0">
              <p className="text-caption text-ink-soft">{card.label}</p>
              <p className="mt-1 truncate text-title tabular-nums text-ink">{card.value}</p>
            </Panel>
          ))}
        </section>

        <nav aria-label="Main screens" className="flex flex-wrap gap-2">
          <Link
            href="/pos"
            className={`${linkBase} gap-2 bg-brand text-on-brand hover:bg-brand-hover`}
          >
            Open POS <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="/products"
            className={`${linkBase} border border-line-strong bg-surface text-ink hover:bg-surface-soft`}
          >
            Manage products
          </Link>
          <Link
            href="/dashboard"
            className={`${linkBase} border border-line-strong bg-surface text-ink hover:bg-surface-soft`}
          >
            Dashboard
          </Link>
        </nav>
      </div>
    </AppShell>
  );
}
