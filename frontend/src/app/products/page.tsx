import Link from 'next/link';
import { prisma } from '@basesales/backend/lib/db';
import { brandConfig } from '@basesales/backend/lib/brand-config';
import ProductManager from '@/features/products/components/product-manager';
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
      active: true,
    },
  });

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6 md:p-10">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{brandConfig.storeName}</p>
          <h1 className="text-2xl font-semibold">Products</h1>
        </div>
        <Link href="/pos" className="rounded-lg border bg-white px-4 py-2 hover:bg-slate-100">
          Go to POS →
        </Link>
      </header>

      <ProductManager products={products} />
    </main>
  );
}
