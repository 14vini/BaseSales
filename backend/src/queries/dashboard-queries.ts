import { dashboardRepository } from '../features/dashboard/repository';
import { getDailyDashboard as getDailyDashboardUseCase } from '../features/dashboard/use-cases';
import type { DashboardData } from '../features/dashboard/use-cases';

export type {
  DashboardData,
  DashboardSale,
  DashboardSaleItem,
  PaymentBreakdown,
} from '../features/dashboard/use-cases';

/** Function to build the daily dashboard data. */
export function getDailyDashboard(now: Date = new Date()): Promise<DashboardData> {
  return getDailyDashboardUseCase(dashboardRepository, now);
}
