import { isLowStock, prisma } from '@basesales/backend';
import PosCart from '@/features/pos/components/pos-cart';
import { requireSession } from '@/shared/session';

export const dynamic = 'force-dynamic';

export default async function PosPage() {
  await requireSession();
  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
    select: {
      id: true,
      name: true,
      category: true,
      priceCents: true,
      stockQty: true,
      minStockAlert: true,
      imageUrl: true,
    },
  });

  return (
    <PosCart
      products={products.map((product) => ({
        ...product,
        lowStock: isLowStock(product),
      }))}
    />
  );
}
