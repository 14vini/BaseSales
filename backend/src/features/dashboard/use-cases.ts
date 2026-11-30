import { brandConfig, type PaymentMethodId } from '../../shared/brand-config';
import type { DashboardRepository } from './repository';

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
export async function getDailyDashboard(
  repository: DashboardRepository,
  now: Date = new Date(),
): Promise<DashboardData> {
  const { start, end } = dayRange(now);
  const snapshot = await repository.getDayData({ start, end });

  const groupedByMethod = new Map(
    snapshot.paymentGroups.map((group) => [group.paymentMethod, group]),
  );

  const byPaymentMethod: PaymentBreakdown[] = brandConfig.paymentMethods.map((method) => {
    const group = groupedByMethod.get(method.id);
    return {
      id: method.id,
      label: method.label,
      totalCents: group?.totalCents ?? 0,
      count: group?.count ?? 0,
    };
  });

  return {
    revenueCents: snapshot.totals.revenueCents,
    salesCount: snapshot.totals.salesCount,
    byPaymentMethod,
    lowStock: snapshot.lowStock,
    recentSales: snapshot.sales.map((sale) => ({
      id: sale.id,
      createdAt: sale.createdAt.toISOString(),
      totalCents: sale.totalCents,
      paymentMethod: sale.paymentMethod as PaymentMethodId,
      items: sale.items.map((item) => ({
        name: item.productName,
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
      })),
    })),
  };
}
