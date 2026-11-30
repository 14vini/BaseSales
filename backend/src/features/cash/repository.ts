import { Prisma } from '../../generated/prisma/client';
import { prisma } from '../../infrastructure/prisma';

/** Opaque handle for an open cash transaction. */
export type CashTransaction = object;

export interface CashSessionRow {
  id: string;
  openedAt: Date;
  openingCents: number;
}

export interface CashSessionCloseData {
  closedAt: Date;
  expectedCents: number;
  closingCents: number;
  differenceCents: number;
}

export interface CashRepository {
  $transaction<T>(work: (tx: CashTransaction) => Promise<T>): Promise<T>;
  findOpen(tx: CashTransaction): Promise<CashSessionRow | null>;
  create(tx: CashTransaction, openingCents: number): Promise<CashSessionRow>;
  sumSales(tx: CashTransaction, start: Date, end: Date): Promise<number>;
  close(tx: CashTransaction, id: string, data: CashSessionCloseData): Promise<number>;
}

function asTransaction(handle: CashTransaction): Prisma.TransactionClient {
  return handle as unknown as Prisma.TransactionClient;
}

/** Prisma-backed cash session repository. */
export const cashRepository: CashRepository = {
  $transaction<T>(work: (tx: CashTransaction) => Promise<T>): Promise<T> {
    return prisma.$transaction((tx) => work(tx as unknown as CashTransaction));
  },
  findOpen(tx) {
    return asTransaction(tx).cashSession.findFirst({
      where: { closedAt: null },
      orderBy: { openedAt: 'desc' },
      select: { id: true, openedAt: true, openingCents: true },
    });
  },
  create(tx, openingCents) {
    return asTransaction(tx).cashSession.create({
      data: { openingCents },
      select: { id: true, openedAt: true, openingCents: true },
    });
  },
  async sumSales(tx, start, end) {
    const result = await asTransaction(tx).sale.aggregate({
      where: {
        status: 'COMPLETED',
        createdAt: { gte: start, lte: end },
      },
      _sum: { totalCents: true },
    });
    return result._sum.totalCents ?? 0;
  },
  async close(tx, id, data) {
    const updated = await asTransaction(tx).cashSession.updateMany({
      where: { id, closedAt: null },
      data,
    });
    return updated.count;
  },
};
