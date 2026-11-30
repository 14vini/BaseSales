import { test } from 'node:test';
import assert from 'node:assert/strict';
import './env';
import {
  createSession,
  hashPassword,
  verifyPassword,
  verifySession,
} from '../src/shared/auth';

async function signedToken(payload: object): Promise<string> {
  const encoded = Buffer.from(JSON.stringify(payload))
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(process.env.AUTH_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(encoded),
  );
  const signed = Buffer.from(String.fromCharCode(...new Uint8Array(signature)))
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${encoded}.${signed}`;
}


test('hashPassword produces distinct salted salt:hash values', async () => {
  const first = await hashPassword('correct horse battery staple');
  const second = await hashPassword('correct horse battery staple');
  assert.notEqual(first, second);
  const [salt, hash] = first.split(':');
  assert.match(salt, /^[0-9a-f]{32}$/);
  assert.match(hash, /^[0-9a-f]{128}$/);
});

test('verifyPassword accepts the matching password only', async () => {
  const stored = await hashPassword('s3cret-pass');
  assert.equal(await verifyPassword('s3cret-pass', stored), true);
  assert.equal(await verifyPassword('wrong-pass', stored), false);
  assert.equal(await verifyPassword('', stored), false);
});

test('verifyPassword rejects malformed stored values', async () => {
  assert.equal(await verifyPassword('anything', ''), false);
  assert.equal(await verifyPassword('anything', 'nonsense'), false);
  assert.equal(await verifyPassword('anything', 'abc:xyz'), false);
});

test('session tokens carry the operator role and accept legacy tokens', async () => {
  const admin = await verifySession(await createSession('admin@example.test', 'ADMIN'));
  assert.deepEqual(admin, { subject: 'admin@example.test', role: 'ADMIN' });

  const cashier = await verifySession(await createSession('cashier@example.test'));
  assert.deepEqual(cashier, { subject: 'cashier@example.test', role: 'CASHIER' });

  const legacy = await verifySession(
    await signedToken({ sub: 'old@example.test', exp: Date.now() + 60000 }),
  );
  assert.deepEqual(legacy, { subject: 'old@example.test', role: 'CASHIER' });

  const invalidRole = await verifySession(
    await signedToken({ sub: 'old@example.test', exp: Date.now() + 60000, role: 'ROOT' }),
  );
  assert.equal(invalidRole?.role, 'CASHIER');
});
