import {
  closeCashSession as closeCashSessionUseCase,
  openCashSession as openCashSessionUseCase,
} from '../features/cash/use-cases';
import { cashRepository } from '../features/cash/repository';
import type { ActionResult, CashSessionResultData } from '../shared/action-types';

/** Function to open a cash session with an initial cash amount. */
export function openCashSession(
  openingCents: number,
): Promise<ActionResult<CashSessionResultData>> {
  return openCashSessionUseCase(openingCents, cashRepository);
}

/** Function to close the current cash session and reconcile the drawer. */
export function closeCashSession(
  closingCents: number,
): Promise<ActionResult<CashSessionResultData>> {
  return closeCashSessionUseCase(closingCents, cashRepository);
}
