import { brandConfig, type PaymentMethodId } from '../lib/brand-config';
import { prisma } from '../lib/db';

export type PaymentBreakdown = {
  id: 'PIX' | 'CREDIT' | 'DEBIT' | 'CASH';
  label: string;
  totalCents: number;
  count: number;
};

export type DashboardSaleItem = {
  name: string;
  quantity: number;
  unitPriceCents: number;
};

export type DashboardSale = {
  id: string;
  createdAt: string;
  totalCents: number;
  paymentMethod: 'PIX' | 'CREDIT' | 'DEBIT' | 'CASH';
  items: DashboardSaleItem[];
};

export type DashboardData = {
  revenueCents: number;
  salesCount: number;
  byPaymentMethod: PaymentBreakdown[];
  lowStock: Array<{
    id: string;
    name: string;
    category: string;
    stockQty: number;
    minStockAlert: number;
  }>;
  recentSales: DashboardSale[];
};

/** Function to compute the local-time day window. */
function dayRange(now: Date): { start: Date; end: Date } {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return { start, end };
}

/** Function to build the daily dashboard data. */
export async function getDailyDashboard(now: Date = new Date()): Promise<DashboardData> {
  const { start, end } = dayRange(now);
  const where = { createdAt: { gte: start, lt: end } };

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

  const groupedByMethod = new Map<string, (typeof grouped)[number]>();
  for (const group of grouped) {
    groupedByMethod.set(group.paymentMethod, group);
  }

  const byPaymentMethod: PaymentBreakdown[] = brandConfig.paymentMethods.map((method) => {
    const group = groupedByMethod.get(method.id);
    return {
      id: method.id,
      label: method.label,
      totalCents: group?._sum.totalCents ?? 0,
      count: group?._count._all ?? 0,
    };
  });

  return {
    revenueCents: totals._sum.totalCents ?? 0,
    salesCount: totals._count._all,
    byPaymentMethod,
    lowStock: lowStockProducts,
    recentSales: sales.map((sale) => ({
      id: sale.id,
      createdAt: sale.createdAt.toISOString(),
      totalCents: sale.totalCents,
      paymentMethod: sale.paymentMethod as PaymentMethodId,
      items: sale.items.map((item) => ({
        name: item.product.name,
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
      })),
    })),
  };
}
