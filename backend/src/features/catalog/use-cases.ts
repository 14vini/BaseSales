import { brandConfig } from '../../shared/brand-config';
import { isLowStock } from '../../shared/stock';
import type { CatalogRepository } from './repository';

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
export async function getPosCatalog(
  repository: CatalogRepository,
): Promise<PosCatalog> {
  const rows = await repository.findActiveProducts();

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
