import { Prisma } from '../generated/prisma/client';
import { brandConfig } from '../lib/brand-config';
import { prisma } from '../lib/db';
import { toErrorMessage } from '../lib/errors';
import { fail, ok, type ActionResult } from '../lib/action-types';
import {
  requireCategory,
  requireId,
  requireInt,
  requirePriceCents,
  requireString,
  readString,
} from '../lib/validation';

interface ProductInput {
  name: string;
  category: string;
  priceCents: number;
  stockQty: number;
  minStockAlert: number;
  active: boolean;
}

function readBoolean(formData: FormData, key: string, fallback: boolean): boolean {
  const raw = readString(formData, key);
  if (!raw) return fallback;
  return raw === 'true' || raw === 'on' || raw === '1';
}

function parseProductForm(formData: FormData): ProductInput {
  return {
    name: requireString(readString(formData, 'name'), 'name'),
    category: requireCategory(readString(formData, 'category')),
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

function isNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025'
  );
}

export async function createProduct(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  try {
    const product = await prisma.product.create({
      data: parseProductForm(formData),
      select: { id: true },
    });
    return ok(product);
  } catch (error) {
    return fail(toErrorMessage(error));
  }
}

export async function updateProduct(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  try {
    const id = requireId(readString(formData, 'id'));
    const product = await prisma.product.update({
      where: { id },
      data: parseProductForm(formData),
      select: { id: true },
    });
    return ok(product);
  } catch (error) {
    if (isNotFound(error)) return fail('Product not found.');
    return fail(toErrorMessage(error));
  }
}

/** Function to add stock to a product. */
export async function restockProduct(
  formData: FormData,
): Promise<ActionResult<{ id: string; stockQty: number }>> {
  try {
    const id = requireId(readString(formData, 'id'));
    const quantity = requireInt(readString(formData, 'quantity'), 'quantity', 1);
    const product = await prisma.product.update({
      where: { id },
      data: { stockQty: { increment: quantity } },
      select: { id: true, stockQty: true },
    });
    return ok(product);
  } catch (error) {
    if (isNotFound(error)) return fail('Product not found.');
    return fail(toErrorMessage(error));
  }
}
