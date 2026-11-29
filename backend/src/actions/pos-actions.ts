import {
  ok,
  fail,
  type ActionResult,
  type CheckoutInput,
  type CheckoutResultData,
} from '../lib/action-types';
import { prisma } from '../lib/db';
import { CheckoutError, toErrorMessage, ValidationError } from '../lib/errors';
import { requireId, requireInt, requirePaymentMethod } from '../lib/validation';

/** Function to process a checkout atomically. */
export async function processCheckout(
  input: CheckoutInput,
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

    const result = await prisma.$transaction(async (tx) => {
      const ids = [...quantities.keys()];
      const products = await tx.product.findMany({ where: { id: { in: ids } } });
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

      const sale = await tx.sale.create({
        data: {
          totalCents,
          paymentMethod,
          items: {
            create: lines.map(({ productId, quantity, unitPriceCents }) => ({
              productId,
              quantity,
              unitPriceCents,
            })),
          },
        },
        select: { id: true },
      });

      for (const line of lines) {
        const updated = await tx.product.updateMany({
          where: {
            id: line.productId,
            active: true,
            stockQty: { gte: line.quantity },
          },
          data: { stockQty: { decrement: line.quantity } },
        });
        if (updated.count !== 1) {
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
