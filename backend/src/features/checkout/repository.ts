import { Prisma } from '../../generated/prisma/client';
import { prisma } from '../../infrastructure/prisma';
import type {
  DeliveryStatusId,
  ServiceTypeId,
} from '../../shared/action-types';
import type { PaymentMethodId } from '../../shared/brand-config';

/** Opaque handle for an open checkout transaction. */
export type CheckoutTransaction = object;

export interface CheckoutProductRow {
  id: string;
  name: string;
  active: boolean;
  stockQty: number;
  priceCents: number;
}

export interface CheckoutSaleLine {
  productId: string;
  quantity: number;
  unitPriceCents: number;
  variantLabel?: string;
  modifiers?: string;
}

export interface CheckoutSaleData {
  totalCents: number;
  paymentMethod: PaymentMethodId;
  items: CheckoutSaleLine[];
  serviceType?: ServiceTypeId;
  tableId?: string;
  customerName?: string;
  deliveryStatus?: DeliveryStatusId | null;
}

export interface CheckoutRepository {
  $transaction<T>(work: (tx: CheckoutTransaction) => Promise<T>): Promise<T>;
  findProductsByIds(
    tx: CheckoutTransaction,
    ids: string[],
  ): Promise<CheckoutProductRow[]>;
  findActiveTable(
    tx: CheckoutTransaction,
    id: string,
  ): Promise<{ id: string } | null>;
  createSale(tx: CheckoutTransaction, data: CheckoutSaleData): Promise<{ id: string }>;
  decrementStockIfAvailable(
    tx: CheckoutTransaction,
    productId: string,
    quantity: number,
  ): Promise<number>;
  applyCustomerStamp(tx: CheckoutTransaction, phone: string): Promise<void>;
}

function asTransaction(handle: CheckoutTransaction): Prisma.TransactionClient {
  return handle as unknown as Prisma.TransactionClient;
}

/** Prisma-backed checkout repository. */
export const checkoutRepository: CheckoutRepository = {
  $transaction<T>(work: (tx: CheckoutTransaction) => Promise<T>): Promise<T> {
    return prisma.$transaction((tx) => work(tx as unknown as CheckoutTransaction));
  },
  findProductsByIds(tx, ids) {
    return asTransaction(tx).product.findMany({
      where: { id: { in: ids } },
      select: {
        id: true,
        name: true,
        active: true,
        stockQty: true,
        priceCents: true,
      },
    });
  },
  findActiveTable(tx, id) {
    return asTransaction(tx).diningTable.findFirst({
      where: { id, active: true },
      select: { id: true },
    });
  },
  createSale(tx, data) {
    return asTransaction(tx).sale.create({
      data: {
        totalCents: data.totalCents,
        paymentMethod: data.paymentMethod,
        serviceType: data.serviceType,
        tableId: data.tableId,
        customerName: data.customerName,
        deliveryStatus: data.deliveryStatus,
        items: { create: data.items.map((item) => ({ ...item })) },
      },
      select: { id: true },
    });
  },
  async decrementStockIfAvailable(tx, productId, quantity) {
    const updated = await asTransaction(tx).product.updateMany({
      where: {
        id: productId,
        active: true,
        stockQty: { gte: quantity },
      },
      data: { stockQty: { decrement: quantity } },
    });
    return updated.count;
  },
  async applyCustomerStamp(tx, phone) {
    const client = asTransaction(tx);
    const customer = await client.customer.upsert({
      where: { phone },
      create: { phone, name: phone },
      update: {},
      select: { id: true },
    });
    const reset = await client.customer.updateMany({
      where: { id: customer.id, stamps: { gte: 9 } },
      data: { stamps: 0, rewards: { increment: 1 } },
    });
    if (reset.count === 0) {
      await client.customer.updateMany({
        where: { id: customer.id },
        data: { stamps: { increment: 1 } },
      });
    }
  },
};
