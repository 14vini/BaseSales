import { prisma } from '../infrastructure/prisma';
import {
  CheckoutError,
  NotFoundError,
  toErrorMessage,
  ValidationError,
} from '../shared/errors';
import { requireId, requireString } from '../shared/validation';
import {
  fail,
  ok,
  type ActionResult,
  type CheckoutInput,
  type CheckoutResultData,
  type VoidSaleInput,
  type VoidSaleResultData,
} from '../shared/action-types';
import { checkoutRepository } from '../features/checkout/repository';
import { processCheckout as processCheckoutUseCase } from '../features/checkout/use-cases';

/** Function to process a checkout atomically. */
export function processCheckout(
  input: CheckoutInput,
): Promise<ActionResult<CheckoutResultData>> {
  return processCheckoutUseCase(input, checkoutRepository);
}

/** Function to void a sale and restore its stock atomically. */
export async function voidSale(
  input: VoidSaleInput,
): Promise<ActionResult<VoidSaleResultData>> {
  try {
    if (!input) throw new ValidationError('Sale is required.');
    const saleId = requireId(input.saleId, 'saleId');
    const reason = requireString(input.reason, 'reason', 200);

    const result = await prisma.$transaction(async (tx) => {
      const sale = await tx.sale.findUnique({
        where: { id: saleId },
        select: {
          status: true,
          items: { select: { productId: true, quantity: true } },
        },
      });
      if (!sale) throw new NotFoundError('Sale not found.');
      if (sale.status === 'VOIDED') throw new CheckoutError('Sale is already voided.');

      const claimed = await tx.sale.updateMany({
        where: { id: saleId, status: 'COMPLETED' },
        data: { status: 'VOIDED', voidedAt: new Date(), voidReason: reason },
      });
      if (claimed.count !== 1) throw new CheckoutError('Sale is already voided.');

      let restoredUnits = 0;
      for (const item of sale.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQty: { increment: item.quantity } },
        });
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            delta: item.quantity,
            reason: `VOID:${reason}`,
          },
        });
        restoredUnits += item.quantity;
      }
      return { saleId, restoredUnits };
    });

    return ok(result);
  } catch (error) {
    if (error instanceof NotFoundError) return fail(error.message);
    return fail(toErrorMessage(error));
  }
}
