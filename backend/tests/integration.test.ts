import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import './env';
import { prisma } from '../src/infrastructure/prisma';
import { processCheckout } from '../src/actions/pos-actions';
import {
  createProduct,
  restockProduct,
  updateProduct,
} from '../src/actions/product-actions';

// RUN_DB_TESTS=1 enables DB tests.
const withDb = process.env.RUN_DB_TESTS === '1';
const dbTest = withDb ? test : test.skip;

let breadId: string;
let coffeeId: string;
let extraId: string;
const createdSales: string[] = [];

function testSalesCount() {
  return prisma.sale.count({
    where: { items: { some: { productId: { in: [breadId, coffeeId] } } } },
  });
}

before(async () => {
  if (!withDb) return;
  const suffix = Date.now();
  const bread = await prisma.product.create({
    data: {
      name: `Test croissant ${suffix}`,
      category: 'breads',
      priceCents: 790,
      stockQty: 5,
      minStockAlert: 2,
    },
  });
  const coffee = await prisma.product.create({
    data: {
      name: `Test coffee ${suffix}`,
      category: 'coffee',
      priceCents: 590,
      stockQty: 3,
      minStockAlert: 1,
    },
  });
  breadId = bread.id;
  coffeeId = coffee.id;
});

after(async () => {
  if (!withDb) return;
  if (createdSales.length > 0) {
    await prisma.saleItem.deleteMany({ where: { saleId: { in: createdSales } } });
    await prisma.sale.deleteMany({ where: { id: { in: createdSales } } });
  }
  await prisma.product.deleteMany({
    where: { id: { in: [breadId, coffeeId, extraId].filter(Boolean) } },
  });
  await prisma.$disconnect();
});

dbTest('checkout uses database prices and ignores client prices', async () => {
  const result = await processCheckout({
    items: [{ productId: breadId, quantity: 2, priceCents: 1 } as never],
    paymentMethod: 'PIX',
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  createdSales.push(result.data.saleId);
  assert.equal(result.data.totalCents, 1580);
  assert.equal(result.data.itemCount, 1);

  const sale = await prisma.sale.findUniqueOrThrow({
    where: { id: result.data.saleId },
    include: { items: true },
  });
  assert.equal(sale.totalCents, 1580);
  assert.equal(sale.items[0].unitPriceCents, 790);

  const product = await prisma.product.findUniqueOrThrow({ where: { id: breadId } });
  assert.equal(product.stockQty, 3);
});

dbTest('insufficient stock is rejected without writing a sale', async () => {
  const before = await testSalesCount();
  const result = await processCheckout({
    items: [{ productId: breadId, quantity: 999 }],
    paymentMethod: 'CASH',
  });
  assert.equal(result.ok, false);
  assert.match(result.ok ? '' : result.error, /Not enough stock/);
  assert.equal(await testSalesCount(), before);
  const product = await prisma.product.findUniqueOrThrow({ where: { id: breadId } });
  assert.equal(product.stockQty, 3);
});

dbTest('one inactive product rolls back the whole checkout', async () => {
  await prisma.product.update({ where: { id: coffeeId }, data: { active: false } });
  const before = await testSalesCount();
  const result = await processCheckout({
    items: [
      { productId: breadId, quantity: 1 },
      { productId: coffeeId, quantity: 1 },
    ],
    paymentMethod: 'DEBIT',
  });
  await prisma.product.update({ where: { id: coffeeId }, data: { active: true } });

  assert.equal(result.ok, false);
  assert.equal(await testSalesCount(), before);
  const bread = await prisma.product.findUniqueOrThrow({ where: { id: breadId } });
  assert.equal(bread.stockQty, 3);
});

dbTest('duplicate lines are charged once and decrement stock once', async () => {
  const result = await processCheckout({
    items: [
      { productId: breadId, quantity: 1 },
      { productId: breadId, quantity: 2 },
    ],
    paymentMethod: 'CREDIT',
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  createdSales.push(result.data.saleId);
  assert.equal(result.data.totalCents, 2370);
  assert.equal(result.data.itemCount, 1);
  const bread = await prisma.product.findUniqueOrThrow({ where: { id: breadId } });
  assert.equal(bread.stockQty, 0);
});

function productForm(fields: Record<string, string>): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  return form;
}

dbTest('product actions convert prices and change stock atomically', async () => {
  const created = await createProduct(
    productForm({
      name: `Test muffin ${Date.now()}`,
      category: 'cakes',
      price: '12.90',
      stockQty: '10',
      minStockAlert: '2',
    }),
  );
  assert.equal(created.ok, true);
  if (!created.ok) return;
  extraId = created.data.id;

  const product = await prisma.product.findUniqueOrThrow({ where: { id: extraId } });
  assert.equal(product.priceCents, 1290);

  const updated = await updateProduct(
    productForm({
      id: extraId,
      name: product.name,
      category: 'cakes',
      price: '13,50',
      stockQty: '10',
      minStockAlert: '2',
      active: 'true',
    }),
  );
  assert.equal(updated.ok, true);

  const restocked = await restockProduct(
    productForm({ id: extraId, quantity: '5' }),
  );
  assert.equal(restocked.ok, true);
  const after = await prisma.product.findUniqueOrThrow({ where: { id: extraId } });
  assert.equal(after.priceCents, 1350);
  assert.equal(after.stockQty, 15);
});

dbTest('invalid inputs never reach the database', async () => {
  const badCategory = await createProduct(
    productForm({ name: 'Bad', category: 'pizza', price: '1.00', stockQty: '1' }),
  );
  assert.equal(badCategory.ok, false);
  const missing = await restockProduct(
    productForm({ id: 'does-not-exist', quantity: '1' }),
  );
  assert.equal(missing.ok, false);
});
