import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import './env';
import { prisma } from '../src/infrastructure/prisma';
import {
  countOperators,
  createOperator,
  findOperatorByEmail,
} from '../src/features/auth/repository';
import {
  createSession,
  verifyPassword,
  verifySession,
} from '../src/shared/auth';

const withDb = process.env.RUN_DB_TESTS === '1';
const dbTest = withDb ? test : test.skip;
const email = `operator-${Date.now()}@example.test`;
let operatorId: string | null = null;

after(async () => {
  if (!withDb) return;
  if (operatorId) {
    await prisma.operator.deleteMany({ where: { id: operatorId } });
  }
  await prisma.$disconnect();
});

dbTest('createOperator stores a hash and findOperatorByEmail loads it', async () => {
  const wasFirst = (await countOperators()) === 0;
  const operator = await createOperator({
    name: 'Test Operator',
    email,
    password: 'test-password-123',
  });
  operatorId = operator.id;

  assert.equal(operator.role, wasFirst ? 'ADMIN' : 'CASHIER');
  assert.equal(operator.email, email);
  assert.match(operator.passwordHash, /^[0-9a-f]{32}:[0-9a-f]{128}$/);

  const found = await findOperatorByEmail(email);
  assert.equal(found?.id, operator.id);
  assert.equal(found?.name, 'Test Operator');
  assert.equal(await verifyPassword('test-password-123', found!.passwordHash), true);
  assert.equal(await verifyPassword('wrong-password', found!.passwordHash), false);
  assert.equal(await findOperatorByEmail(`missing-${email}`), null);

  assert.ok((await countOperators()) > 0);
  const token = await createSession(found!.email, found!.role);
  const session = await verifySession(token);
  assert.equal(session?.subject, found!.email);
  assert.equal(session?.role, found!.role);

  const adminEmail = `admin-${Date.now()}@example.test`;
  const admin = await createOperator({
    name: 'Test Admin',
    email: adminEmail,
    password: 'test-password-123',
    role: 'ADMIN',
  });
  assert.equal((await findOperatorByEmail(adminEmail))?.role, 'ADMIN');
  assert.equal((await verifySession(await createSession(admin.email, admin.role)))?.role, 'ADMIN');
  await prisma.operator.deleteMany({ where: { id: admin.id } });
});
