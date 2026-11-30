import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import './env';
import { prisma } from '../src/infrastructure/prisma';
import { brandConfig } from '../src/shared/brand-config';
import { getDailyDashboard } from '../src/queries/dashboard-queries';
import { getPosCatalog } from '../src/queries/pos-queries';

// RUN_DB_TESTS=1 enables DB tests.
const withDb = process.env.RUN_DB_TESTS === '1';
const dbTest = withDb ? test : test.skip;
const testDay = new Date(2031, 0, 15, 12, 0, 0);

let cakeId: string;
let coffeeId: string;
let inactiveId: string;
let pixSaleId: string;
let cashSaleId: string;
let oldSaleId: string;

before(async () => {
  if (!withDb) return;
  const suffix = Date.now();

  const cake = await prisma.product.create({
    data: {
      name: `Dashboard cake ${suffix}`,
      category: 'cakes',
      priceCents: 1000,
      stockQty: 2,
      minStockAlert: 5,
    },
  });
  const coffee = await prisma.product.create({
    data: {
      name: `Dashboard coffee ${suffix}`,
      category: 'coffee',
      priceCents: 500,
      stockQty: 20,
      minStockAlert: 5,
    },
  });
  const inactive = await prisma.product.create({
    data: {
      name: `Dashboard inactive ${suffix}`,
      category: 'other',
      priceCents: 300,
      stockQty: 0,
      minStockAlert: 1,
      active: false,
    },
  });
  cakeId = cake.id;
  coffeeId = coffee.id;
  inactiveId = inactive.id;

  const yesterday = new Date(2031, 0, 14, 12, 0, 0);

  const pix = await prisma.sale.create({
    data: {
      createdAt: new Date(2031, 0, 15, 10, 0, 0),
      totalCents: 2000,
      paymentMethod: 'PIX',
      items: {
        create: [
          { productId: cakeId, quantity: 1, unitPriceCents: 1000 },
          { productId: coffeeId, quantity: 2, unitPriceCents: 500 },
        ],
      },
    },
    select: { id: true },
  });
  const cash = await prisma.sale.create({
    data: {
      createdAt: new Date(2031, 0, 15, 11, 0, 0),
      totalCents: 500,
      paymentMethod: 'CASH',
      items: { create: { productId: coffeeId, quantity: 1, unitPriceCents: 500 } },
    },
    select: { id: true },
  });
  const old = await prisma.sale.create({
    data: {
      totalCents: 9999,
      paymentMethod: 'CREDIT',
      createdAt: yesterday,
      items: { create: { productId: coffeeId, quantity: 1, unitPriceCents: 9999 } },
    },
    select: { id: true },
  });
  pixSaleId = pix.id;
  cashSaleId = cash.id;
  oldSaleId = old.id;
});

after(async () => {
  if (!withDb) return;
  const saleIds = [pixSaleId, cashSaleId, oldSaleId].filter(Boolean);
  if (saleIds.length > 0) {
    await prisma.saleItem.deleteMany({ where: { saleId: { in: saleIds } } });
    await prisma.sale.deleteMany({ where: { id: { in: saleIds } } });
  }
  const productIds = [cakeId, coffeeId, inactiveId].filter(Boolean);
  if (productIds.length > 0) {
    await prisma.product.deleteMany({ where: { id: { in: productIds } } });
  }
  await prisma.$disconnect();
});

dbTest('POS catalog exposes only active products with config categories', async () => {
  const catalog = await getPosCatalog();

  assert.deepEqual(
    catalog.categories.map((category) => category.id),
    brandConfig.categories.map((category) => category.id),
  );
  assert.equal(catalog.categories[0].label, brandConfig.categories[0].label);

  const cake = catalog.products.find((product) => product.id === cakeId);
  const coffee = catalog.products.find((product) => product.id === coffeeId);
  assert.ok(cake);
  assert.ok(coffee);
  assert.equal(cake.priceCents, 1000);
  assert.equal(cake.lowStock, true);
  assert.equal(coffee.lowStock, false);
  assert.equal(
    catalog.products.some((product) => product.id === inactiveId),
    false,
  );
});

dbTest('daily dashboard aggregates only today sales, in cents', async () => {
  const dashboard = await getDailyDashboard(testDay);

  assert.equal(dashboard.salesCount, 2);
  assert.equal(dashboard.revenueCents, 2500);

  assert.equal(dashboard.byPaymentMethod.length, brandConfig.paymentMethods.length);
  const pix = dashboard.byPaymentMethod.find((method) => method.id === 'PIX');
  const cash = dashboard.byPaymentMethod.find((method) => method.id === 'CASH');
  const credit = dashboard.byPaymentMethod.find((method) => method.id === 'CREDIT');
  assert.equal(pix?.totalCents, 2000);
  assert.equal(pix?.count, 1);
  assert.equal(cash?.totalCents, 500);
  assert.equal(credit?.totalCents, 0);
  assert.equal(credit?.label, 'Credit card');
});

dbTest('dashboard low-stock list ignores inactive items', async () => {
  const dashboard = await getDailyDashboard(testDay);
  const ids = dashboard.lowStock.map((product) => product.id);

  assert.ok(ids.includes(cakeId));
  assert.equal(ids.includes(coffeeId), false);
  assert.equal(ids.includes(inactiveId), false);
});

dbTest('recent sales are serializable and include frozen item prices', async () => {
  const dashboard = await getDailyDashboard(testDay);

  assert.equal(dashboard.recentSales.length, 2);
  assert.equal(dashboard.recentSales.some((sale) => sale.id === oldSaleId), false);

  const pix = dashboard.recentSales.find((sale) => sale.id === pixSaleId);
  assert.ok(pix);
  assert.equal(pix.totalCents, 2000);
  assert.equal(typeof pix.createdAt, 'string');
  assert.ok(Number.isFinite(Date.parse(pix.createdAt)));
  assert.equal(pix.items.length, 2);
  const cakeLine = pix.items.find((item) => item.name.startsWith('Dashboard cake'));
  assert.ok(cakeLine);
  assert.equal(cakeLine.unitPriceCents, 1000);
});
