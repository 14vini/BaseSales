import { brandConfig, type CurrencyCode } from './brand-config';

/** Function to convert an amount to integer cents. */
export function toCents(amount: number): number {
  if (!Number.isFinite(amount)) {
    throw new Error('Amount must be a finite number.');
  }
  return Math.round(amount * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

/** Parse a price typed by a user: "12.90" or "12,90" -> 1290 cents. */
export function parsePriceToCents(input: string): number | null {
  const normalized = input.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }
  return toCents(Number(normalized));
}

export function formatCents(
  cents: number,
  currencyCode: CurrencyCode = brandConfig.currency.active,
): string {
  const format = brandConfig.currency.formats[currencyCode];
  return new Intl.NumberFormat(format.locale, {
    style: 'currency',
    currency: format.currency,
  }).format(fromCents(cents));
}
