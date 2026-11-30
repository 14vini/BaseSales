import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import './env';
import { prisma } from '../src/infrastructure/prisma';
import { closeCashSession, openCashSession } from '../src/actions/cash-actions';
import { processCheckout, voidSale } from '../src/actions/pos-actions';
import { restockProduct } from '../src/actions/product-actions';
import { getStockHistory } from '../src/features/stock/use-cases';

// RUN_DB_TESTS=1 enables DB tests.
const withDb = process.env.RUN_DB_TESTS === '1';
const dbTest = withDb ? test : test.skip;

let productId: string;
let productName: string;
const saleIds: string[] = [];
const sessionIds: string[] = [];

function productForm(fields: Record<string, string>): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  return form;
}

async function stockQty(): Promise<number> {
  const product = await prisma.product.findUniqueOrThrow({ where: { id: productId } });
  return product.stockQty;
}

before(async () => {
  if (!withDb) return;
  productName = `Wave2 product ${Date.now()}`;
  const product = await prisma.product.create({
    data: {
      name: productName,
      category: 'other',
      priceCents: 1250,
      stockQty: 10,
      minStockAlert: 1,
    },
  });
  productId = product.id;
});

after(async () => {
  if (!withDb) return;
  if (saleIds.length > 0) {
    await prisma.saleItem.deleteMany({ where: { saleId: { in: saleIds } } });
    await prisma.sale.deleteMany({ where: { id: { in: saleIds } } });
  }
  if (sessionIds.length > 0) {
    await prisma.cashSession.deleteMany({ where: { id: { in: sessionIds } } });
  }
  await prisma.stockMovement.deleteMany({ where: { productId } });
  await prisma.product.deleteMany({ where: { id: productId } });
  await prisma.$disconnect();
});

dbTest('checkout stores variant and modifiers using database prices', async () => {
  const result = await processCheckout({
    items: [
      {
        productId,
        quantity: 2,
        variantLabel: 'Large',
        modifiers: ['Extra sugar', 'Oat milk'],
      },
    ],
    paymentMethod: 'PIX',
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  saleIds.push(result.data.saleId);
  assert.equal(result.data.totalCents, 2500);

  const sale = await prisma.sale.findUniqueOrThrow({
    where: { id: result.data.saleId },
    include: { items: true },
  });
  assert.equal(sale.items[0].variantLabel, 'Large');
  assert.deepEqual(JSON.parse(sale.items[0].modifiers!), ['Extra sugar', 'Oat milk']);
  assert.equal(sale.items[0].unitPriceCents, 1250);

  const longLabel = await processCheckout({
    items: [{ productId, quantity: 1, variantLabel: 'x'.repeat(41) }],
    paymentMethod: 'PIX',
  });
  assert.equal(longLabel.ok, false);
  const manyModifiers = await processCheckout({
    items: [{ productId, quantity: 1, modifiers: ['a', 'b', 'c', 'd', 'e'] }],
    paymentMethod: 'PIX',
  });
  assert.equal(manyModifiers.ok, false);
});

dbTest('voiding a sale restores stock and records VOID movements', async () => {
  const checkout = await processCheckout({
    items: [{ productId, quantity: 2 }],
    paymentMethod: 'CASH',
  });
  assert.equal(checkout.ok, true);
  if (!checkout.ok) return;
  saleIds.push(checkout.data.saleId);
  const before = await stockQty();

  const reason = 'Customer changed mind';
  const voided = await voidSale({ saleId: checkout.data.saleId, reason });
  assert.equal(voided.ok, true);
  if (!voided.ok) return;
  assert.equal(voided.data.saleId, checkout.data.saleId);
  assert.equal(voided.data.restoredUnits, 2);
  assert.equal(await stockQty(), before + 2);

  const sale = await prisma.sale.findUniqueOrThrow({
    where: { id: checkout.data.saleId },
  });
  assert.equal(sale.status, 'VOIDED');
  assert.equal(sale.voidReason, reason);
  assert.ok(sale.voidedAt);

  const movements = await prisma.stockMovement.findMany({
    where: { productId, reason: `VOID:${reason}` },
  });
  assert.equal(movements.length, 1);
  assert.equal(movements[0].delta, 2);

  const again = await voidSale({ saleId: checkout.data.saleId, reason });
  assert.equal(again.ok, false);
});

dbTest('restocking a product records a RESTOCK movement', async () => {
  const before = await stockQty();
  const result = await restockProduct(productForm({ id: productId, quantity: '3' }));
  assert.equal(result.ok, true);
  assert.equal(await stockQty(), before + 3);

  const movement = await prisma.stockMovement.findFirst({
    where: { productId, reason: 'RESTOCK' },
  });
  assert.equal(movement?.delta, 3);
});

dbTest('cash sessions compute the closing difference from completed sales', async () => {
  const opened = await openCashSession(10000);
  assert.equal(opened.ok, true);
  if (!opened.ok) return;
  sessionIds.push(opened.data.sessionId);
  assert.equal((await openCashSession(5000)).ok, false);

  const sale = await processCheckout({
    items: [{ productId, quantity: 1 }],
    paymentMethod: 'CASH',
  });
  assert.equal(sale.ok, true);
  if (!sale.ok) return;
  saleIds.push(sale.data.saleId);

  const closed = await closeCashSession(12000);
  assert.equal(closed.ok, true);
  if (!closed.ok) return;
  assert.ok(closed.data.expectedCents! >= sale.data.totalCents);
  assert.equal(closed.data.differenceCents, 12000 - closed.data.expectedCents!);

  const session = await prisma.cashSession.findUniqueOrThrow({
    where: { id: opened.data.sessionId },
  });
  assert.equal(session.expectedCents, closed.data.expectedCents);
  assert.equal(session.differenceCents, closed.data.differenceCents);
  assert.equal((await closeCashSession(1000)).ok, false);
});

dbTest('stock history returns restock and void rows with product names', async () => {
  const history = await getStockHistory(100);
  const rows = history.filter((row) => row.productId === productId);

  assert.ok(
    rows.some(
      (row) =>
        row.reason === 'RESTOCK' &&
        row.delta === 3 &&
        row.productName === productName,
    ),
  );
  assert.ok(rows.some((row) => row.reason.startsWith('VOID:') && row.delta === 2));
  assert.ok(rows.every((row) => typeof row.createdAt === 'string'));
});
