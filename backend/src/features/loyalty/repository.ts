import { prisma } from '../../infrastructure/prisma';

export interface LoyaltyCustomerRow {
  id: string;
  name: string;
  phone: string;
  stamps: number;
  rewards: number;
}

export interface LoyaltyRepository {
  findTop(limit: number): Promise<LoyaltyCustomerRow[]>;
}

/** Prisma-backed loyalty customer repository. */
export const loyaltyRepository: LoyaltyRepository = {
  findTop(limit) {
    return prisma.customer.findMany({
      orderBy: [{ stamps: 'desc' }, { id: 'asc' }],
      take: limit,
      select: {
        id: true,
        name: true,
        phone: true,
        stamps: true,
        rewards: true,
      },
    });
  },
};
