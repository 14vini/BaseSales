import { prisma } from '../infrastructure/prisma';
import {
  fail,
  ok,
  type ActionResult,
  type SaleHistoryView,
  type SaleReceiptView,
} from '../shared/action-types';
import { NotFoundError, toErrorMessage } from '../shared/errors';
import { requireId, requireInt } from '../shared/validation';

/** Function to list recent sales for the accounting view. */
export async function getSalesHistory(
  limit = 50,
): Promise<ActionResult<SaleHistoryView[]>> {
  try {
    const take = requireInt(limit, 'limit', 1, 200);
    const sales = await prisma.sale.findMany({
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take,
      select: {
        id: true,
        createdAt: true,
        totalCents: true,
        paymentMethod: true,
        serviceType: true,
        customerName: true,
        table: { select: { label: true } },
        _count: { select: { items: true } },
      },
    });

    return ok(
      sales.map((sale) => ({
        id: sale.id,
        createdAt: sale.createdAt.toISOString(),
        totalCents: sale.totalCents,
        paymentMethod: sale.paymentMethod,
        serviceType: sale.serviceType,
        tableLabel: sale.table?.label ?? null,
        customerName: sale.customerName,
        itemCount: sale._count.items,
      })),
    );
  } catch (error) {
    return fail(toErrorMessage(error));
  }
}

/** Function to load one sale with frozen item prices for a receipt. */
export async function getSaleReceipt(
  id: string,
): Promise<ActionResult<SaleReceiptView>> {
  try {
    const saleId = requireId(id, 'saleId');
    const sale = await prisma.sale.findUnique({
      where: { id: saleId },
      select: {
        id: true,
        createdAt: true,
        totalCents: true,
        paymentMethod: true,
        serviceType: true,
        customerName: true,
        deliveryStatus: true,
        table: { select: { number: true, label: true } },
        items: {
          select: {
            quantity: true,
            unitPriceCents: true,
            product: { select: { name: true } },
          },
        },
      },
    });
    if (!sale) throw new NotFoundError('Sale not found.');

    return ok({
      id: sale.id,
      createdAt: sale.createdAt.toISOString(),
      totalCents: sale.totalCents,
      paymentMethod: sale.paymentMethod,
      serviceType: sale.serviceType,
      tableLabel: sale.table?.label ?? null,
      tableNumber: sale.table?.number ?? null,
      customerName: sale.customerName,
      deliveryStatus: sale.deliveryStatus,
      itemCount: sale.items.length,
      items: sale.items.map((item) => ({
        name: item.product.name,
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
      })),
    });
  } catch (error) {
    return fail(toErrorMessage(error));
  }
}
