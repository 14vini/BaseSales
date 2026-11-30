import { test } from 'node:test';
import assert from 'node:assert/strict';
import './env';
import {
  formatCents,
  fromCents,
  parsePriceToCents,
  toCents,
} from '../src/shared/money';

test('money stays in integer cents', () => {
  assert.equal(toCents(12.9), 1290);
  assert.equal(toCents(0.07), 7);
  assert.equal(fromCents(1290), 12.9);
  assert.throws(() => toCents(Number.NaN));
});

test('price input accepts dot or comma and rejects bad shapes', () => {
  assert.equal(parsePriceToCents('12.90'), 1290);
  assert.equal(parsePriceToCents('12,90'), 1290);
  assert.equal(parsePriceToCents('7'), 700);
  assert.equal(parsePriceToCents('-1'), null);
  assert.equal(parsePriceToCents('1.234'), null);
  assert.equal(parsePriceToCents('abc'), null);
});

test('currency formatting follows brand-config', () => {
  assert.match(formatCents(1290, 'BRL'), /12,90/);
  assert.match(formatCents(1290, 'USD'), /\$12\.90/);
});
