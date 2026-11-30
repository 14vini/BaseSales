import type { StockMovementView } from '../../shared/action-types';
import { requireInt } from '../../shared/validation';
import { stockRepository, type StockRepository } from './repository';

/** Function to list recent stock movements with their product names. */
export async function getStockHistoryUseCase(
  repository: StockRepository,
  limit = 20,
): Promise<StockMovementView[]> {
  const take = requireInt(limit, 'limit', 1, 100);
  const rows = await repository.findRecent(take);
  return rows.map((row) => ({
    id: row.id,
    productId: row.productId,
    productName: row.productName,
    delta: row.delta,
    reason: row.reason,
    createdAt: row.createdAt.toISOString(),
  }));
}

/** Function to get the most recent stock movements. */
export function getStockHistory(limit = 20): Promise<StockMovementView[]> {
  return getStockHistoryUseCase(stockRepository, limit);
}
