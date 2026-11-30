import { prisma } from '../infrastructure/prisma';

/** Quote a CSV field when it contains a comma, quote or line break. */
function csvField(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** Function to export every sale as CSV, in cents. */
export async function exportSalesCsv(): Promise<string> {
  const sales = await prisma.sale.findMany({
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: {
      items: {
        include: { product: { select: { name: true } } },
      },
    },
  });

  const rows = ['id,createdAt,paymentMethod,totalCents,items'];
  for (const sale of sales) {
    const items = sale.items
      .map(
        (item) =>
          `${item.quantity}x ${item.product.name} @ ${item.unitPriceCents}c`,
      )
      .join('; ');
    rows.push(
      [
        sale.id,
        sale.createdAt.toISOString(),
        sale.paymentMethod,
        String(sale.totalCents),
        items,
      ]
        .map(csvField)
        .join(','),
    );
  }

  return `${rows.join('\r\n')}\r\n`;
}
