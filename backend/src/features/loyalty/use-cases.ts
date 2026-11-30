import type { LoyaltyCustomerView } from '../../shared/action-types';
import { requireInt } from '../../shared/validation';
import { loyaltyRepository, type LoyaltyRepository } from './repository';

export type { LoyaltyCustomerRow, LoyaltyRepository } from './repository';

/** Function to list loyalty customers with the most stamps. */
export async function getTopLoyaltyCustomers(
  repository: LoyaltyRepository,
  limit = 10,
): Promise<LoyaltyCustomerView[]> {
  const take = requireInt(limit, 'limit', 1, 100);
  const rows = await repository.findTop(take);
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    phone: row.phone,
    stamps: row.stamps,
    rewards: row.rewards,
  }));
}

/** Function to get the top loyalty customers for the dashboard. */
export function getLoyalty(limit = 10): Promise<LoyaltyCustomerView[]> {
  return getTopLoyaltyCustomers(loyaltyRepository, limit);
}
