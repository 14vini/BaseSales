import { prisma } from '../../infrastructure/prisma';

export interface StockMovementRow {
  id: string;
  productId: string;
  productName: string;
  delta: number;
  reason: string;
  createdAt: Date;
}

export interface StockRepository {
  findRecent(limit: number): Promise<StockMovementRow[]>;
}

/** Prisma-backed stock movement repository. */
export const stockRepository: StockRepository = {
  async findRecent(limit) {
    const rows = await prisma.stockMovement.findMany({
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit,
      select: {
        id: true,
        productId: true,
        delta: true,
        reason: true,
        createdAt: true,
        product: { select: { name: true } },
      },
    });
    return rows.map(({ product, ...row }) => ({
      ...row,
      productName: product.name,
    }));
  },
};
