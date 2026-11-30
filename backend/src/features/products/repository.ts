import { Prisma } from '../../generated/prisma/client';
import { prisma } from '../../infrastructure/prisma';
import { NotFoundError } from '../../shared/errors';
import type { ProductIdResult, ProductInput, RestockResult } from './types';

export interface ProductRepository {
  create(data: ProductInput): Promise<ProductIdResult>;
  update(id: string, data: ProductInput): Promise<ProductIdResult>;
  restock(id: string, quantity: number): Promise<RestockResult>;
}

function isNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025'
  );
}

function handleProductError(error: unknown): never {
  if (isNotFound(error)) throw new NotFoundError();
  throw error;
}

/** Prisma-backed product repository. */
export const productRepository: ProductRepository = {
  create(data) {
    return prisma.product.create({ data, select: { id: true } });
  },
  async update(id, data) {
    try {
      return await prisma.product.update({
        where: { id },
        data,
        select: { id: true },
      });
    } catch (error) {
      handleProductError(error);
    }
  },
  async restock(id, quantity) {
    try {
      return await prisma.$transaction(async (tx) => {
        const product = await tx.product.update({
          where: { id },
          data: { stockQty: { increment: quantity } },
          select: { id: true, stockQty: true },
        });
        await tx.stockMovement.create({
          data: { productId: id, delta: quantity, reason: 'RESTOCK' },
        });
        return product;
      });
    } catch (error) {
      handleProductError(error);
    }
  },
};
