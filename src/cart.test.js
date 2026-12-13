import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateTotals, cartReducer, initialCartState } from './cart.js';

const mug = { id: 'mug', name: 'Mug', price: 100 };

test('adding a product increments its existing quantity', () => {
  const once = cartReducer(initialCartState, { type: 'add', product: mug });
  const twice = cartReducer(once, { type: 'add', product: mug });

  assert.equal(twice.items.length, 1);
  assert.equal(twice.items[0].quantity, 2);
});

test('quantity updates stay at a minimum of one and removing the last item clears coupon', () => {
  const withItem = cartReducer(initialCartState, { type: 'add', product: mug });
  const updated = cartReducer(withItem, { type: 'set-quantity', id: mug.id, quantity: 0 });
  const discounted = cartReducer(updated, { type: 'apply-coupon', code: 'SAVE10' });
  const emptied = cartReducer(discounted, { type: 'remove', id: mug.id });

  assert.equal(updated.items[0].quantity, 1);
  assert.equal(emptied.items.length, 0);
  assert.equal(emptied.coupon, null);
});

test('coupon discount is applied before GST', () => {
  const totals = calculateTotals([{ price: 100, quantity: 2 }], { discount: 10 });

  assert.equal(totals.subtotal, 200);
  assert.equal(totals.discount, 20);
  assert.equal(totals.gst, 32.4);
  assert.equal(totals.total, 212.4);
});

test('invalid coupons report an error without replacing the active coupon', () => {
  const discounted = cartReducer(initialCartState, { type: 'apply-coupon', code: 'SAVE10' });
  const invalid = cartReducer(discounted, { type: 'apply-coupon', code: 'NOPE' });
  const prototypeKey = cartReducer(initialCartState, { type: 'apply-coupon', code: '__proto__' });

  assert.equal(invalid.coupon.code, 'SAVE10');
  assert.ok(invalid.couponError);
  assert.equal(prototypeKey.coupon, null);
  assert.ok(prototypeKey.couponError);
});
