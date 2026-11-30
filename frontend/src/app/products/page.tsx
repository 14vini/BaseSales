import Link from 'next/link';
import { brandConfig, prisma } from '@basesales/backend';
import ProductManager from '@/features/products/components/product-manager';
import StockHistory from '@/features/products/components/stock-history';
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
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-soft">
              {brandConfig.storeName}
            </p>
            <h1 className="text-xl font-bold text-ink sm:text-2xl">Products</h1>
            <p className="text-xs text-ink-soft">Manage the catalog and stock levels.</p>
          </div>
          <Link
            href="/pos"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-soft"
          >
            Go to POS <span aria-hidden="true">→</span>
          </Link>
        </header>

        <ProductManager products={products}>
          <StockHistory />
        </ProductManager>
      </div>
    </AppShell>
  );
}
