/** Types shared by Client Components and Server Actions. */

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface CheckoutLineInput {
  productId: string;
  quantity: number;
  variantLabel?: string;
  modifiers?: string[];
}

export interface CheckoutInput {
  items: CheckoutLineInput[];
  paymentMethod: string;
  customerPhone?: string;
}

export interface CheckoutResultData {
  saleId: string;
  totalCents: number;
  itemCount: number;
}

export interface LoyaltyCustomerView {
  id: string;
  name: string;
  phone: string;
  stamps: number;
  rewards: number;
}

export interface VoidSaleInput {
  saleId: string;
  reason: string;
}

export interface VoidSaleResultData {
  saleId: string;
  restoredUnits: number;
}

export interface CashSessionResultData {
  sessionId: string;
  openedAt: string;
  openingCents: number;
  closedAt?: string;
  expectedCents?: number;
  closingCents?: number;
  differenceCents?: number;
}

export interface StockMovementView {
  id: string;
  productId: string;
  productName: string;
  delta: number;
  reason: string;
  createdAt: string;
}

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail(error: string): ActionResult<never> {
  return { ok: false, error };
}
