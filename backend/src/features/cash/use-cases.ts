import {
  fail,
  ok,
  type ActionResult,
  type CashSessionResultData,
} from '../../shared/action-types';
import { CheckoutError, toErrorMessage } from '../../shared/errors';
import { requireInt } from '../../shared/validation';
import type { CashRepository } from './repository';

/** Function to open a cash session when none is open. */
export async function openCashSession(
  openingCents: unknown,
  repository: CashRepository,
): Promise<ActionResult<CashSessionResultData>> {
  try {
    const cents = requireInt(openingCents, 'openingCents', 0);
    const session = await repository.$transaction(async (tx) => {
      if (await repository.findOpen(tx)) {
        throw new CheckoutError('A cash session is already open.');
      }
      return repository.create(tx, cents);
    });
    return ok({
      sessionId: session.id,
      openedAt: session.openedAt.toISOString(),
      openingCents: session.openingCents,
    });
  } catch (error) {
    return fail(toErrorMessage(error));
  }
}

/** Function to close the latest open session and reconcile its sales. */
export async function closeCashSession(
  closingCents: unknown,
  repository: CashRepository,
): Promise<ActionResult<CashSessionResultData>> {
  try {
    const cents = requireInt(closingCents, 'closingCents', 0);
    const result = await repository.$transaction(async (tx) => {
      const session = await repository.findOpen(tx);
      if (!session) throw new CheckoutError('No open cash session.');

      const closedAt = new Date();
      const expectedCents = await repository.sumSales(tx, session.openedAt, closedAt);
      const differenceCents = cents - expectedCents;
      const updated = await repository.close(tx, session.id, {
        closedAt,
        expectedCents,
        closingCents: cents,
        differenceCents,
      });
      if (updated !== 1) throw new CheckoutError('No open cash session.');

      return {
        sessionId: session.id,
        openedAt: session.openedAt.toISOString(),
        closedAt: closedAt.toISOString(),
        openingCents: session.openingCents,
        expectedCents,
        closingCents: cents,
        differenceCents,
      };
    });
    return ok(result);
  } catch (error) {
    return fail(toErrorMessage(error));
  }
}
