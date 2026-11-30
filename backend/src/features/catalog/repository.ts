import { prisma } from '../../infrastructure/prisma';

export interface CatalogProductRow {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  stockQty: number;
  minStockAlert: number;
}

export interface CatalogRepository {
  findActiveProducts(): Promise<CatalogProductRow[]>;
}

/** Prisma-backed catalog repository. */
export const catalogRepository: CatalogRepository = {
  findActiveProducts() {
    return prisma.product.findMany({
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
  },
};
