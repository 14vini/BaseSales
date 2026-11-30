/** White-label store configuration. */

export type CurrencyCode = 'BRL' | 'USD';
export type PaymentMethodId = 'PIX' | 'CREDIT' | 'DEBIT' | 'CASH';

export interface StoreCategory {
  id: string;
  label: string;
}

export interface CurrencyFormat {
  locale: string;
  currency: string;
}

export interface PaymentMethodOption {
  id: PaymentMethodId;
  label: string;
}

export const brandConfig = {
  storeName: 'BaseSales Bakery & Coffee',
  logoText: 'BaseSale',
  tagline: 'Fresh bread, cakes and coffee',
  locale: 'pt-BR',
  dailyGoalCents: 100000,
  /** Optional WhatsApp number for order-ahead links, digits only. */
  whatsappNumber: '',

  currency: {
    active: 'BRL' as CurrencyCode,
    formats: {
      BRL: { locale: 'pt-BR', currency: 'BRL' },
      USD: { locale: 'en-US', currency: 'USD' },
    } satisfies Record<CurrencyCode, CurrencyFormat>,
  },

  categories: [
    { id: 'cakes', label: 'Cakes' },
    { id: 'breads', label: 'Breads' },
    { id: 'coffee', label: 'Coffee' },
    { id: 'other', label: 'Other' },
  ] as const satisfies readonly StoreCategory[],

  paymentMethods: [
    { id: 'PIX', label: 'PIX' },
    { id: 'CREDIT', label: 'Credit card' },
    { id: 'DEBIT', label: 'Debit card' },
    { id: 'CASH', label: 'Cash' },
  ] as const satisfies readonly PaymentMethodOption[],

  defaults: {
    minStockAlert: 5,
    active: true,
  },
};

export type CategoryId = (typeof brandConfig.categories)[number]['id'];

export function isCategoryId(value: string): value is CategoryId {
  return brandConfig.categories.some((category) => category.id === value);
}

export function getCategoryLabel(id: string): string {
  return brandConfig.categories.find((category) => category.id === id)?.label ?? id;
}

export function isPaymentMethodId(value: string): value is PaymentMethodId {
  return brandConfig.paymentMethods.some((method) => method.id === value);
}

export function getPaymentMethodLabel(id: PaymentMethodId): string {
  return brandConfig.paymentMethods.find((method) => method.id === id)?.label ?? id;
}
