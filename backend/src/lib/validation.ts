import { isCategoryId, isPaymentMethodId, type PaymentMethodId } from './brand-config';
import { ValidationError } from './errors';
import { parsePriceToCents } from './money';

/** Read one field from FormData. Files and missing values become ''. */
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

/** User enters major units ("12.90"); we store integer cents. */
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

/** Function to require a non-empty id. */
export function requireId(value: unknown, field = 'id'): string {
  return requireString(value, field, 64);
}
