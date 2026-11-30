import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import './env';
import { prisma } from '../src/infrastructure/prisma';
import { processCheckout } from '../src/actions/pos-actions';
import { getLoyalty } from '../src/features/loyalty/use-cases';

// RUN_DB_TESTS=1 enables DB tests.
const withDb = process.env.RUN_DB_TESTS === '1';
const dbTest = withDb ? test : test.skip;

const formattedPhone = `+55 (11) 9${Date.now().toString().slice(-8)}`;
const phone = formattedPhone.replace(/\D/g, '');
const saleIds: string[] = [];
let productId = '';
let customerId: string | null = null;

before(async () => {
  if (!withDb) return;
  const product = await prisma.product.create({
    data: {
      name: `Loyalty product ${Date.now()}`,
      category: 'other',
      priceCents: 500,
      stockQty: 12,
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
  if (customerId) {
    await prisma.customer.deleteMany({ where: { id: customerId } });
  }
  await prisma.product.deleteMany({ where: { id: productId } });
  await prisma.$disconnect();
});

function checkout() {
  return processCheckout({
    items: [{ productId, quantity: 1 }],
    paymentMethod: 'PIX',
    customerPhone: formattedPhone,
  });
}

dbTest('checkout stamps customers and awards a reward on the tenth stamp', async () => {
  const first = await checkout();
  assert.equal(first.ok, true);
  if (!first.ok) return;
  saleIds.push(first.data.saleId);
  assert.equal(first.data.totalCents, 500);

  let customer = await prisma.customer.findUniqueOrThrow({ where: { phone } });
  customerId = customer.id;
  assert.equal(customer.name, phone);
  assert.equal(customer.stamps, 1);
  assert.equal(customer.rewards, 0);

  for (let visit = 0; visit < 8; visit += 1) {
    const next = await checkout();
    assert.equal(next.ok, true);
    if (next.ok) saleIds.push(next.data.saleId);
  }
  customer = await prisma.customer.findUniqueOrThrow({ where: { id: customerId } });
  assert.equal(customer.stamps, 9);
  assert.equal(customer.rewards, 0);

  const tenth = await checkout();
  assert.equal(tenth.ok, true);
  if (tenth.ok) saleIds.push(tenth.data.saleId);
  customer = await prisma.customer.findUniqueOrThrow({ where: { id: customerId } });
  assert.equal(customer.stamps, 0);
  assert.equal(customer.rewards, 1);
});

dbTest('invalid customerPhone is rejected without writing a sale', async () => {
  const before = await prisma.sale.count({
    where: { items: { some: { productId } } },
  });
  const result = await processCheckout({
    items: [{ productId, quantity: 1 }],
    paymentMethod: 'CASH',
    customerPhone: '123',
  });
  assert.equal(result.ok, false);
  assert.match(result.ok ? '' : result.error, /8 to 15 digits/);
  assert.equal(await prisma.sale.count({ where: { items: { some: { productId } } } }), before);
  assert.equal(await prisma.customer.count({ where: { phone: '123' } }), 0);
});

dbTest('getLoyalty returns serializable rows ordered by stamps', async () => {
  const rows = await getLoyalty();
  assert.ok(rows.length > 0);
  assert.ok(rows.length <= 10);
  assert.ok(rows.every((row, index) => index === 0 || rows[index - 1].stamps >= row.stamps));
  for (const row of rows) {
    assert.deepEqual(JSON.parse(JSON.stringify(row)), row);
  }
});
