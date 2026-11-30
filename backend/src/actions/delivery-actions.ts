import { prisma } from '../infrastructure/prisma';
import { dayRange } from '../shared/day';
import {
  fail,
  ok,
  type ActionResult,
  type DeliveryOrderView,
  type DeliveryStatusId,
  type DeliveryStatusView,
} from '../shared/action-types';
import { NotFoundError, ValidationError, toErrorMessage } from '../shared/errors';
import { requireDeliveryStatus, requireId } from '../shared/validation';

const FORWARD: Record<DeliveryStatusId, DeliveryStatusId | null> = {
  PENDING: 'PREPARING',
  PREPARING: 'READY',
  READY: 'DELIVERED',
  DELIVERED: null,
};

function canTransition(
  current: DeliveryStatusId,
  next: DeliveryStatusId,
): boolean {
  if (current === next) return true;
  return next === 'PENDING' || FORWARD[current] === next;
}

function toView(sale: {
  id: string;
  createdAt: Date;
  totalCents: number;
  customerName: string | null;
  serviceType: DeliveryStatusView['serviceType'];
  deliveryStatus: DeliveryStatusId | null;
}): DeliveryStatusView {
  return {
    id: sale.id,
    createdAt: sale.createdAt.toISOString(),
    totalCents: sale.totalCents,
    customerName: sale.customerName,
    serviceType: sale.serviceType,
    deliveryStatus: sale.deliveryStatus!,
  };
}

/** Function to list today's delivery orders with their items. */
export async function getDeliveryQueue(
  now: Date = new Date(),
): Promise<ActionResult<DeliveryOrderView[]>> {
  try {
    const { start, end } = dayRange(now);
    const sales = await prisma.sale.findMany({
      where: { serviceType: 'DELIVERY', createdAt: { gte: start, lt: end } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        customerName: true,
        createdAt: true,
        totalCents: true,
        deliveryStatus: true,
        items: {
          select: {
            quantity: true,
            unitPriceCents: true,
            product: { select: { name: true } },
          },
        },
      },
    });

    return ok(
      sales.map((sale) => ({
        id: sale.id,
        customerName: sale.customerName,
        createdAt: sale.createdAt.toISOString(),
        totalCents: sale.totalCents,
        deliveryStatus: sale.deliveryStatus ?? 'PENDING',
        items: sale.items.map((item) => ({
          name: item.product.name,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
        })),
      })),
    );
  } catch (error) {
    return fail(toErrorMessage(error));
  }
}

/** Function to advance or reset a delivery order's status. */
export async function setDeliveryStatus(
  saleId: string,
  status: string,
): Promise<ActionResult<DeliveryStatusView>> {
  try {
    const id = requireId(saleId, 'saleId');
    const next = requireDeliveryStatus(status);

    const updated = await prisma.$transaction(async (tx) => {
      const sale = await tx.sale.findUnique({
        where: { id },
        select: { deliveryStatus: true },
      });
      if (!sale) throw new NotFoundError('Sale not found.');
      if (!sale.deliveryStatus || !canTransition(sale.deliveryStatus, next)) {
        throw new ValidationError('Invalid delivery status transition.');
      }
      return tx.sale.update({
        where: { id },
        data: { deliveryStatus: next },
        select: {
          id: true,
          createdAt: true,
          totalCents: true,
          customerName: true,
          serviceType: true,
          deliveryStatus: true,
        },
      });
    });

    return ok(toView(updated));
  } catch (error) {
    return fail(toErrorMessage(error));
  }
}
