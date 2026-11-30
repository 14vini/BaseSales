/** Types shared by Client Components and Server Actions. */

import type { PaymentMethodId } from './brand-config';

export const SERVICE_TYPES = ['COUNTER', 'DINE_IN', 'TAKE_AWAY', 'DELIVERY'] as const;
export type ServiceTypeId = (typeof SERVICE_TYPES)[number];

export const DELIVERY_STATUSES = [
  'PENDING',
  'PREPARING',
  'READY',
  'DELIVERED',
] as const;
export type DeliveryStatusId = (typeof DELIVERY_STATUSES)[number];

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
  serviceType?: string;
  tableId?: string;
  customerName?: string;
}

export interface TableView {
  id: string;
  number: number;
  label: string;
  active: boolean;
  salesCount: number;
  totalCents: number;
}

export interface ReceiptItemView {
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export interface DeliveryOrderView {
  id: string;
  customerName: string | null;
  createdAt: string;
  totalCents: number;
  deliveryStatus: DeliveryStatusId;
  items: ReceiptItemView[];
}

export interface DeliveryStatusView {
  id: string;
  createdAt: string;
  totalCents: number;
  customerName: string | null;
  serviceType: ServiceTypeId;
  deliveryStatus: DeliveryStatusId;
}

export interface SaleHistoryView {
  id: string;
  createdAt: string;
  totalCents: number;
  paymentMethod: PaymentMethodId;
  serviceType: ServiceTypeId;
  tableLabel: string | null;
  customerName: string | null;
  itemCount: number;
}

export interface SaleReceiptView {
  id: string;
  createdAt: string;
  totalCents: number;
  paymentMethod: PaymentMethodId;
  serviceType: ServiceTypeId;
  tableLabel: string | null;
  tableNumber: number | null;
  customerName: string | null;
  deliveryStatus: DeliveryStatusId | null;
  itemCount: number;
  items: ReceiptItemView[];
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
