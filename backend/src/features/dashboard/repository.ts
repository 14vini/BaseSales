import { prisma } from '../../infrastructure/prisma';

export interface DayRange {
  start: Date;
  end: Date;
}

export interface DashboardTotals {
  revenueCents: number;
  salesCount: number;
}

export interface PaymentGroup {
  paymentMethod: string;
  totalCents: number;
  count: number;
}

export interface LowStockRow {
  id: string;
  name: string;
  category: string;
  stockQty: number;
  minStockAlert: number;
}

export interface RecentSaleRow {
  id: string;
  createdAt: Date;
  totalCents: number;
  paymentMethod: string;
  items: Array<{
    quantity: number;
    unitPriceCents: number;
    productName: string;
  }>;
}

export interface DashboardSnapshot {
  totals: DashboardTotals;
  paymentGroups: PaymentGroup[];
  lowStock: LowStockRow[];
  sales: RecentSaleRow[];
}

export interface DashboardRepository {
  getDayData(range: DayRange): Promise<DashboardSnapshot>;
}

/** Prisma-backed dashboard repository. */
export const dashboardRepository: DashboardRepository = {
  async getDayData(range) {
    const where = { createdAt: { gte: range.start, lt: range.end } };

    const [totals, grouped, lowStockProducts, sales] = await Promise.all([
      prisma.sale.aggregate({
        where,
        _sum: { totalCents: true },
        _count: { _all: true },
      }),
      prisma.sale.groupBy({
        by: ['paymentMethod'],
        where,
        _sum: { totalCents: true },
        _count: { _all: true },
      }),
      prisma.product.findMany({
        where: {
          active: true,
          stockQty: { lte: prisma.product.fields.minStockAlert },
        },
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          category: true,
          stockQty: true,
          minStockAlert: true,
        },
      }),
      prisma.sale.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: 10,
        select: {
          id: true,
          createdAt: true,
          totalCents: true,
          paymentMethod: true,
          items: {
            select: {
              quantity: true,
              unitPriceCents: true,
              product: { select: { name: true } },
            },
          },
        },
      }),
    ]);

    return {
      totals: {
        revenueCents: totals._sum.totalCents ?? 0,
        salesCount: totals._count._all,
      },
      paymentGroups: grouped.map((group) => ({
        paymentMethod: group.paymentMethod,
        totalCents: group._sum.totalCents ?? 0,
        count: group._count._all,
      })),
      lowStock: lowStockProducts,
      sales: sales.map((sale) => ({
        id: sale.id,
        createdAt: sale.createdAt,
        totalCents: sale.totalCents,
        paymentMethod: sale.paymentMethod,
        items: sale.items.map((item) => ({
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          productName: item.product.name,
        })),
      })),
    };
  },
};
