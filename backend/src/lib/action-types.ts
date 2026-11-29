/** Types shared by Client Components and Server Actions. */

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface CheckoutLineInput {
  productId: string;
  quantity: number;
}

export interface CheckoutInput {
  items: CheckoutLineInput[];
  paymentMethod: string;
}

export interface CheckoutResultData {
  saleId: string;
  totalCents: number;
  itemCount: number;
}

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail(error: string): ActionResult<never> {
  return { ok: false, error };
}
