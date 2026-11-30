import { fail, ok, type ActionResult } from '../../shared/action-types';
import { brandConfig } from '../../shared/brand-config';
import { NotFoundError, toErrorMessage } from '../../shared/errors';
import {
  readString,
  requireCategory,
  requireId,
  requireInt,
  requirePriceCents,
  requireString,
  parseOptionalUrl,
} from '../../shared/validation';
import type { ProductRepository } from './repository';
import type { ProductInput } from './types';

function readBoolean(formData: FormData, key: string, fallback: boolean): boolean {
  const raw = readString(formData, key);
  if (!raw) return fallback;
  return raw === 'true' || raw === 'on' || raw === '1';
}

/** Function to parse a product form into validated data. */
function parseProductForm(formData: FormData): ProductInput {
  return {
    name: requireString(readString(formData, 'name'), 'name'),
    category: requireCategory(readString(formData, 'category')),
    imageUrl: parseOptionalUrl(readString(formData, 'imageUrl')),
    priceCents: requirePriceCents(readString(formData, 'price'), 'price'),
    stockQty: requireInt(readString(formData, 'stockQty'), 'stockQty', 0),
    minStockAlert: requireInt(
      readString(formData, 'minStockAlert') || String(brandConfig.defaults.minStockAlert),
      'minStockAlert',
      0,
    ),
    active: readBoolean(formData, 'active', brandConfig.defaults.active),
  };
}

/** Function to create a product. */
export async function createProduct(
  formData: FormData,
  repository: ProductRepository,
): Promise<ActionResult<{ id: string }>> {
  try {
    const product = await repository.create(parseProductForm(formData));
    return ok(product);
  } catch (error) {
    return fail(toErrorMessage(error));
  }
}

/** Function to update a product. */
export async function updateProduct(
  formData: FormData,
  repository: ProductRepository,
): Promise<ActionResult<{ id: string }>> {
  try {
    const id = requireId(readString(formData, 'id'));
    const product = await repository.update(id, parseProductForm(formData));
    return ok(product);
  } catch (error) {
    if (error instanceof NotFoundError) return fail('Product not found.');
    return fail(toErrorMessage(error));
  }
}

/** Function to add stock to a product. */
export async function restockProduct(
  formData: FormData,
  repository: ProductRepository,
): Promise<ActionResult<{ id: string; stockQty: number }>> {
  try {
    const id = requireId(readString(formData, 'id'));
    const quantity = requireInt(readString(formData, 'quantity'), 'quantity', 1);
    const product = await repository.restock(id, quantity);
    return ok(product);
  } catch (error) {
    if (error instanceof NotFoundError) return fail('Product not found.');
    return fail(toErrorMessage(error));
  }
}
