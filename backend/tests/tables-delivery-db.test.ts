import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import './env';
import { prisma } from '../src/infrastructure/prisma';
import { processCheckout } from '../src/actions/pos-actions';
import { createTable, getTables } from '../src/actions/table-actions';
import { getDeliveryQueue, setDeliveryStatus } from '../src/actions/delivery-actions';
import { getSaleReceipt, getSalesHistory } from '../src/actions/sales-actions';

const withDb = process.env.RUN_DB_TESTS === '1';
const dbTest = withDb ? test : test.skip;

let productId: string;
let tableId: string;
let tableNumber: number;
const saleIds: string[] = [];
const tableIds: string[] = [];

async function checkout(extra: Record<string, unknown> = {}) {
  const result = await processCheckout({
    items: [{ productId, quantity: 2 }],
    paymentMethod: 'CASH',
    ...extra,
  });
  if (!result.ok) throw new Error(`Checkout failed: ${result.error}`);
  assert.equal(result.ok, true);
  saleIds.push(result.data.saleId);
  return result.data;
}

before(async () => {
  if (!withDb) return;
  const suffix = Date.now();
  const product = await prisma.product.create({
    data: {
      name: `Tables delivery product ${suffix}`,
      category: 'other',
      priceCents: 1234,
      stockQty: 100,
      minStockAlert: 1,
    },
  });
  productId = product.id;
  tableNumber = 1_000_000 + (suffix % 1_000_000);
  const table = await prisma.diningTable.create({
    data: { number: tableNumber, label: 'Test Table' },
  });
  tableId = table.id;
  tableIds.push(table.id);
});

after(async () => {
  if (!withDb) return;
  if (saleIds.length > 0) {
    await prisma.saleItem.deleteMany({ where: { saleId: { in: saleIds } } });
    await prisma.sale.deleteMany({ where: { id: { in: saleIds } } });
  }
  if (tableIds.length > 0) {
    await prisma.diningTable.deleteMany({ where: { id: { in: tableIds } } });
  }
  await prisma.stockMovement.deleteMany({ where: { productId } });
  await prisma.product.deleteMany({ where: { id: productId } });
  await prisma.$disconnect();
});

dbTest('checkout stores service type, table and delivery status without changing totals', async () => {
  const dineIn = await checkout({ serviceType: 'DINE_IN', tableId });
  const delivery = await checkout({
    serviceType: 'DELIVERY',
    customerName: 'Maria Silva',
  });
  const counter = await checkout({});

  assert.equal(dineIn.totalCents, 2468);
  const storedDineIn = await prisma.sale.findUniqueOrThrow({
    where: { id: dineIn.saleId },
  });
  assert.equal(storedDineIn.serviceType, 'DINE_IN');
  assert.equal(storedDineIn.tableId, tableId);
  assert.equal(storedDineIn.deliveryStatus, null);

  const storedDelivery = await prisma.sale.findUniqueOrThrow({
    where: { id: delivery.saleId },
  });
  assert.equal(storedDelivery.serviceType, 'DELIVERY');
  assert.equal(storedDelivery.customerName, 'Maria Silva');
  assert.equal(storedDelivery.deliveryStatus, 'PENDING');

  const storedCounter = await prisma.sale.findUniqueOrThrow({
    where: { id: counter.saleId },
  });
  assert.equal(storedCounter.serviceType, 'COUNTER');
  assert.equal(storedCounter.deliveryStatus, null);

  const badService = await processCheckout({
    items: [{ productId, quantity: 1 }],
    paymentMethod: 'PIX',
    serviceType: 'SPACE',
  });
  assert.equal(badService.ok, false);

  const longName = await processCheckout({
    items: [{ productId, quantity: 1 }],
    paymentMethod: 'PIX',
    customerName: 'x'.repeat(81),
  });
  assert.equal(longName.ok, false);

  const missingTable = await processCheckout({
    items: [{ productId, quantity: 1 }],
    paymentMethod: 'PIX',
    tableId: 'missing-table',
  });
  assert.equal(missingTable.ok, false);
});

dbTest('table actions create tables and summarize today sales', async () => {
  let freeNumber = 5000 + (Date.now() % 1000);
  while (await prisma.diningTable.findUnique({ where: { number: freeNumber } })) {
    freeNumber += 1;
  }
  const created = await createTable(freeNumber, 'Action Table');
  assert.equal(created.ok, true);
  if (!created.ok) return;
  tableIds.push(created.data.id);

  const duplicate = await createTable(freeNumber, 'Action Table');
  assert.equal(duplicate.ok, false);
  assert.equal((await createTable(0, 'Bad')).ok, false);

  const inactive = await prisma.diningTable.create({
    data: { number: 2_000_000 + (Date.now() % 1_000_000), label: 'Inactive', active: false },
  });
  tableIds.push(inactive.id);

  const tables = await getTables();
  assert.equal(tables.ok, true);
  if (!tables.ok) return;
  const row = tables.data.find((table) => table.id === tableId);
  assert.ok(row);
  assert.equal(row.number, tableNumber);
  assert.equal(row.label, 'Test Table');
  assert.equal(row.salesCount, 1);
  assert.equal(row.totalCents, 2468);
  assert.ok(tables.data.some((table) => table.id === created.data.id));
  assert.ok(!tables.data.some((table) => table.id === inactive.id));
});

dbTest('delivery queue and status transitions follow the allowed sequence', async () => {
  const queue = await getDeliveryQueue();
  assert.equal(queue.ok, true);
  if (!queue.ok) return;
  const order = queue.data.find((sale) => sale.customerName === 'Maria Silva');
  assert.ok(order);
  assert.equal(order.deliveryStatus, 'PENDING');
  assert.equal(order.totalCents, 2468);
  assert.ok(order.items.some((item) => item.name.includes('Tables delivery product')));
  assert.equal(order.items[0].quantity, 2);
  assert.equal(typeof order.createdAt, 'string');

  const advanced = await setDeliveryStatus(order.id, 'PREPARING');
  assert.equal(advanced.ok, true);
  if (!advanced.ok) return;
  assert.equal(advanced.data.deliveryStatus, 'PREPARING');
  assert.equal(advanced.data.id, order.id);

  assert.equal((await setDeliveryStatus(order.id, 'DELIVERED')).ok, false);
  const ready = await setDeliveryStatus(order.id, 'READY');
  assert.equal(ready.ok, true);
  const delivered = await setDeliveryStatus(order.id, 'DELIVERED');
  assert.equal(delivered.ok, true);
  if (delivered.ok) assert.equal(delivered.data.deliveryStatus, 'DELIVERED');

  const reset = await setDeliveryStatus(order.id, 'PENDING');
  assert.equal(reset.ok, true);
  if (reset.ok) assert.equal(reset.data.deliveryStatus, 'PENDING');
  assert.equal((await setDeliveryStatus('missing-sale', 'READY')).ok, false);
});

dbTest('sales history and receipt return serializable shapes', async () => {
  const history = await getSalesHistory(200);
  assert.equal(history.ok, true);
  if (!history.ok) return;
  const row = history.data.find((sale) => sale.id === saleIds[0]);
  assert.ok(row);
  assert.equal(row.totalCents, 2468);
  assert.equal(row.paymentMethod, 'CASH');
  assert.equal(row.serviceType, 'DINE_IN');
  assert.equal(row.tableLabel, 'Test Table');
  assert.equal(row.itemCount, 1);
  assert.match(row.createdAt, /^\d{4}-\d{2}-\d{2}T/);

  const receipt = await getSaleReceipt(saleIds[0]);
  assert.equal(receipt.ok, true);
  if (!receipt.ok) return;
  assert.equal(receipt.data.id, saleIds[0]);
  assert.equal(receipt.data.totalCents, 2468);
  assert.equal(receipt.data.serviceType, 'DINE_IN');
  assert.equal(receipt.data.tableLabel, 'Test Table');
  assert.equal(receipt.data.tableNumber, tableNumber);
  assert.equal(receipt.data.itemCount, 1);
  assert.equal(receipt.data.items[0].quantity, 2);
  assert.equal(receipt.data.items[0].unitPriceCents, 1234);
  assert.match(receipt.data.items[0].name, /Tables delivery product/);
  assert.equal((await getSaleReceipt('missing-sale')).ok, false);
});
