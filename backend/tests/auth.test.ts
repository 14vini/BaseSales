import { test } from 'node:test';
import assert from 'node:assert/strict';
import './env';
import { hashPassword, verifyPassword } from '../src/shared/auth';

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
