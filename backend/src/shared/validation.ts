import { isCategoryId, isPaymentMethodId, type PaymentMethodId } from './brand-config';
import { ValidationError } from './errors';
import { parsePriceToCents } from './money';

/** Function to read a trimmed field from FormData. */
export function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

export function requireString(value: unknown, field: string, maxLength = 120): string {
  if (typeof value !== 'string') {
    throw new ValidationError(`${field} is required.`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new ValidationError(`${field} is required.`);
  }
  if (trimmed.length > maxLength) {
    throw new ValidationError(`${field} is too long (max ${maxLength} characters).`);
  }
  return trimmed;
}

export function requireInt(
  value: unknown,
  field: string,
  min: number,
  max = 1_000_000,
): number {
  let parsed: number;
  if (typeof value === 'number') {
    parsed = value;
  } else if (typeof value === 'string' && /^-?\d+$/.test(value.trim())) {
    parsed = Number(value.trim());
  } else {
    throw new ValidationError(`${field} must be a whole number.`);
  }

  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    throw new ValidationError(`${field} must be between ${min} and ${max}.`);
  }
  return parsed;
}

/** Function to validate a price and return cents. */
export function requirePriceCents(value: unknown, field = 'price'): number {
  const text = requireString(value, field, 20);
  const cents = parsePriceToCents(text);
  if (cents === null || cents <= 0) {
    throw new ValidationError(`${field} must be a positive amount.`);
  }
  return cents;
}

export function requireCategory(value: unknown): string {
  const category = requireString(value, 'category', 40);
  if (!isCategoryId(category)) {
    throw new ValidationError('Unknown category.');
  }
  return category;
}

export function requirePaymentMethod(value: unknown): PaymentMethodId {
  const method = requireString(value, 'paymentMethod', 20);
  if (!isPaymentMethodId(method)) {
    throw new ValidationError('Unknown payment method.');
  }
  return method;
}

/** Function to parse an optional http(s) URL into a string or null. */
export function parseOptionalUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim() === '') return null;
  let parsed: URL;
  try {
    parsed = new URL(value.trim());
  } catch {
    throw new ValidationError('Image URL must be a valid URL.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new ValidationError('Image URL must use http or https.');
  }
  return parsed.toString();
}

/** Function to require a non-empty id. */
export function requireId(value: unknown, field = 'id'): string {
  return requireString(value, field, 64);
}
