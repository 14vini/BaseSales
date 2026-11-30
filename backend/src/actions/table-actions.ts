import { Prisma } from '../generated/prisma/client';
import { prisma } from '../infrastructure/prisma';
import { dayRange } from '../shared/day';
import {
  fail,
  ok,
  type ActionResult,
  type TableView,
} from '../shared/action-types';
import { toErrorMessage } from '../shared/errors';
import { requireInt, requireString } from '../shared/validation';

/** Function to list active tables with today's sales totals. */
export async function getTables(
  now: Date = new Date(),
): Promise<ActionResult<TableView[]>> {
  try {
    const { start, end } = dayRange(now);
    const tables = await prisma.diningTable.findMany({
      where: { active: true },
      orderBy: [{ number: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        number: true,
        label: true,
        active: true,
        sales: {
          where: { createdAt: { gte: start, lt: end } },
          select: { totalCents: true },
        },
      },
    });

    return ok(
      tables.map((table) => ({
        id: table.id,
        number: table.number,
        label: table.label,
        active: table.active,
        salesCount: table.sales.length,
        totalCents: table.sales.reduce((sum, sale) => sum + sale.totalCents, 0),
      })),
    );
  } catch (error) {
    return fail(toErrorMessage(error));
  }
}

/** Function to create a dining table with a unique number. */
export async function createTable(
  number: number | string,
  label: string,
): Promise<ActionResult<{ id: string }>> {
  try {
    const tableNumber = requireInt(number, 'number', 1, 9999);
    const tableLabel = requireString(label, 'label', 80);
    const table = await prisma.diningTable.create({
      data: { number: tableNumber, label: tableLabel },
      select: { id: true },
    });
    return ok(table);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return fail('A table with that number already exists.');
    }
    return fail(toErrorMessage(error));
  }
}
