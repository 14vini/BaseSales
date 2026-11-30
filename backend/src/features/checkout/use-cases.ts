import {
  fail,
  ok,
  type ActionResult,
  type CheckoutInput,
  type CheckoutLineInput,
  type CheckoutResultData,
} from '../../shared/action-types';
import { CheckoutError, toErrorMessage, ValidationError } from '../../shared/errors';
import {
  optionalString,
  requireId,
  requireInt,
  requirePaymentMethod,
  requireServiceType,
  requireString,
} from '../../shared/validation';
import type { CheckoutRepository } from './repository';

function parseVariantFields(line: CheckoutLineInput): {
  variantLabel?: string;
  modifiers?: string;
} {
  const detail: { variantLabel?: string; modifiers?: string } = {};
  if (typeof line.variantLabel === 'string' && line.variantLabel.trim() !== '') {
    detail.variantLabel = requireString(line.variantLabel, 'variantLabel', 40);
  }
  if (line.modifiers !== undefined && line.modifiers !== null) {
    if (!Array.isArray(line.modifiers) || line.modifiers.length > 4) {
      throw new ValidationError('modifiers must contain at most 4 items.');
    }
    const values = line.modifiers
      .filter((value): value is string => typeof value === 'string' && value.trim() !== '')
      .map((value) => requireString(value, 'modifier', 40));
    if (values.length > 0) detail.modifiers = JSON.stringify(values);
  }
  return detail;
}

function parseCustomerPhone(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') {
    throw new ValidationError('customerPhone must be a string.');
  }
  const digits = value.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    throw new ValidationError('customerPhone must contain 8 to 15 digits.');
  }
  return digits;
}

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
    const customerPhone = parseCustomerPhone(input.customerPhone);
    const serviceType = requireServiceType(input.serviceType);
    const customerName = optionalString(input.customerName, 'customerName', 80);
    const tableId = input.tableId === undefined ? undefined : requireId(input.tableId, 'tableId');

    const quantities = new Map<string, number>();
    const details = new Map<string, { variantLabel?: string; modifiers?: string }>();
    for (const line of input.items) {
      const productId = requireId(line?.productId, 'productId');
      const quantity = requireInt(line?.quantity, 'quantity', 1, 1000);
      const next = (quantities.get(productId) ?? 0) + quantity;
      if (next > 1000) {
        throw new ValidationError('Too many units for one product.');
      }
      quantities.set(productId, next);
      if (!details.has(productId)) details.set(productId, parseVariantFields(line));
    }
    if (quantities.size === 0) {
      throw new ValidationError('Cart is empty.');
    }

    const result = await repository.$transaction(async (tx) => {
      if (tableId) {
        const table = await repository.findActiveTable(tx, tableId);
        if (!table) throw new CheckoutError('Table was not found or is inactive.');
      }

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
          ...details.get(productId),
        };
      });
      const totalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);

      const sale = await repository.createSale(tx, {
        totalCents,
        paymentMethod,
        serviceType,
        tableId,
        customerName,
        deliveryStatus: serviceType === 'DELIVERY' ? 'PENDING' : undefined,
        items: lines.map(
          ({ productId, quantity, unitPriceCents, variantLabel, modifiers }) => ({
            productId,
            quantity,
            unitPriceCents,
            variantLabel,
            modifiers,
          }),
        ),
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

      if (customerPhone) {
        await repository.applyCustomerStamp(tx, customerPhone);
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
