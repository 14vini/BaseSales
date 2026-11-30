import { test } from 'node:test';
import assert from 'node:assert/strict';
import './env';
import {
  requireCategory,
  requireId,
  requireInt,
  requirePaymentMethod,
  requirePriceCents,
  requireString,
  readString,
} from '../src/shared/validation';

test('integer validation enforces range and safe integers', () => {
  assert.equal(requireInt('3', 'quantity', 1), 3);
  assert.equal(requireInt(0, 'stockQty', 0), 0);
  assert.throws(() => requireInt('1.5', 'quantity', 1), /whole number/);
  assert.throws(() => requireInt('-1', 'quantity', 1), /between/);
  assert.throws(() => requireInt('99999999999999999999', 'quantity', 1), /between/);
});

test('price validation converts major units to cents', () => {
  assert.equal(requirePriceCents('13,50'), 1350);
  assert.throws(() => requirePriceCents('0'), /positive/);
  assert.throws(() => requirePriceCents(''), /required/);
});

test('config-driven values are constrained', () => {
  assert.equal(requireCategory('cakes'), 'cakes');
  assert.throws(() => requireCategory('pizza'), /Unknown category/);
  assert.equal(requirePaymentMethod('PIX'), 'PIX');
  assert.throws(() => requirePaymentMethod('BITCOIN'), /Unknown payment method/);
});

test('strings and FormData fields are trimmed and bounded', () => {
  assert.equal(requireString('  Bread  ', 'name'), 'Bread');
  assert.throws(() => requireString('   ', 'name'), /required/);
  assert.throws(() => requireId('', 'id'), /required/);

  const form = new FormData();
  form.set('name', '  Croissant ');
  assert.equal(readString(form, 'name'), 'Croissant');
  assert.equal(readString(form, 'missing'), '');
});
