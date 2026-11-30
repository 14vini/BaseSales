import Link from 'next/link';
import { brandConfig, prisma } from '@basesales/backend';
import ProductManager from '@/features/products/components/product-manager';
import AppShell from '@/shared/ui/AppShell';
import { requireSession } from '@/shared/session';

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  await requireSession();
  const products = await prisma.product.findMany({
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
    select: {
      id: true,
      name: true,
      category: true,
      priceCents: true,
      stockQty: true,
      minStockAlert: true,
      imageUrl: true,
      active: true,
    },
  });

  return (
    <AppShell active="products" title={brandConfig.storeName}>
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-soft">
              {brandConfig.storeName}
            </p>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">Products</h1>
            <p className="text-sm text-ink-soft">Manage the catalog and stock levels.</p>
          </div>
          <Link
            href="/pos"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink shadow-soft transition-colors hover:bg-surface-soft"
          >
            Go to POS <span aria-hidden="true">→</span>
          </Link>
        </header>

        <ProductManager products={products} />
      </div>
    </AppShell>
  );
}
