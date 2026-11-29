import { prisma } from '../lib/db';
import { brandConfig } from '../lib/brand-config';
import { isLowStock } from '../lib/stock';

/** Type for a product in the POS catalog. */
export type PosCatalogProduct = {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  stockQty: number;
  lowStock: boolean;
};

export type PosCatalog = {
  categories: Array<{ id: string; label: string }>;
  products: PosCatalogProduct[];
};

/** Function to get the POS catalog. */
export async function getPosCatalog(): Promise<PosCatalog> {
  const rows = await prisma.product.findMany({
    where: { active: true },
    select: {
      id: true,
      name: true,
      category: true,
      priceCents: true,
      stockQty: true,
      minStockAlert: true,
    },
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
  });

  const products: PosCatalogProduct[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    priceCents: row.priceCents,
    stockQty: row.stockQty,
    lowStock: isLowStock(row),
  }));

  return {
    categories: brandConfig.categories.map(({ id, label }) => ({ id, label })),
    products,
  };
}
