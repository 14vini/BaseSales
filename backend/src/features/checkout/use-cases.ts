import {
  fail,
  ok,
  type ActionResult,
  type CheckoutInput,
  type CheckoutResultData,
} from '../../shared/action-types';
import { CheckoutError, toErrorMessage, ValidationError } from '../../shared/errors';
import { requireId, requireInt, requirePaymentMethod } from '../../shared/validation';
import type { CheckoutRepository } from './repository';

/** Function to process a checkout atomically. */
export async function processCheckout(
  input: CheckoutInput,
  repository: CheckoutRepository,
): Promise<ActionResult<CheckoutResultData>> {
  try {
    if (!input || !Array.isArray(input.items)) {
      throw new ValidationError('Cart is invalid.');
    }

    const paymentMethod = requirePaymentMethod(input.paymentMethod);

    const quantities = new Map<string, number>();
    for (const line of input.items) {
      const productId = requireId(line?.productId, 'productId');
      const quantity = requireInt(line?.quantity, 'quantity', 1, 1000);
      const next = (quantities.get(productId) ?? 0) + quantity;
      if (next > 1000) {
        throw new ValidationError('Too many units for one product.');
      }
      quantities.set(productId, next);
    }
    if (quantities.size === 0) {
      throw new ValidationError('Cart is empty.');
    }

    const result = await repository.$transaction(async (tx) => {
      const ids = [...quantities.keys()];
      const products = await repository.findProductsByIds(tx, ids);
      const byId = new Map(products.map((product) => [product.id, product]));

      for (const [productId, quantity] of quantities) {
        const product = byId.get(productId);
        if (!product) {
          throw new CheckoutError(`Product ${productId} was not found.`);
        }
        if (!product.active) {
          throw new CheckoutError(`${product.name} is no longer available.`);
        }
        if (product.stockQty < quantity) {
          throw new CheckoutError(`Not enough stock for ${product.name}.`);
        }
      }

      const lines = [...quantities].map(([productId, quantity]) => {
        const product = byId.get(productId)!;
        return {
          productId,
          quantity,
          unitPriceCents: product.priceCents,
          lineTotalCents: product.priceCents * quantity,
        };
      });
      const totalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);

      const sale = await repository.createSale(tx, {
        totalCents,
        paymentMethod,
        items: lines.map(({ productId, quantity, unitPriceCents }) => ({
          productId,
          quantity,
          unitPriceCents,
        })),
      });

      for (const line of lines) {
        const updated = await repository.decrementStockIfAvailable(
          tx,
          line.productId,
          line.quantity,
        );
        if (updated !== 1) {
          throw new CheckoutError('Stock changed during checkout. Please try again.');
        }
      }

      return {
        saleId: sale.id,
        totalCents,
        itemCount: lines.length,
      };
    });

    return ok(result);
  } catch (error) {
    return fail(toErrorMessage(error));
  }
}
