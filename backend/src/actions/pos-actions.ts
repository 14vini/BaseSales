import { checkoutRepository } from '../features/checkout/repository';
import { processCheckout as processCheckoutUseCase } from '../features/checkout/use-cases';
import type {
  ActionResult,
  CheckoutInput,
  CheckoutResultData,
} from '../shared/action-types';

/** Function to process a checkout atomically. */
export function processCheckout(
  input: CheckoutInput,
): Promise<ActionResult<CheckoutResultData>> {
  return processCheckoutUseCase(input, checkoutRepository);
}
