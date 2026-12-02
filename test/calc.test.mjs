import { test } from 'node:test';
import assert from 'node:assert/strict';
import { payDown, compare } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

test('a 5% fee added to a 10000 consolidation makes the loan 10500', () => {
  // Fee = 10000 x 5% = 500, added to the principal: 10000 + 500 = 10500.
  const r = compare([{ balance: 10000, apr: 20, payment: 300 }], { apr: 0, termMonths: 10, feePct: 5, feeAdded: true });
  near(r.consolidation.fee, 500);
  near(r.consolidation.principal, 10500);
});

test('one debt of 1000 at 12% paying 100 a month takes 11 months and 58.98 interest', () => {
  // Same schedule as a card: 10.00, 9.10, 8.19 ... 0.58 of interest, each rounded to the cent.
  const r = payDown(1000, 12, 100);
  assert.equal(r.months, 11);
  near(r.interest, 58.98);
  near(r.paid, 1058.98);
});

test('0% debt of 10000 paid at 1000 a month, with a 5% fee: both fee options cost 10500', () => {
  // Financed: principal 10500 over 10 months = 1050 a month, total 10500.
  // Paid upfront: 1000 a month for 10 months (10000) plus the 500 fee, total 10500.
  const debts = [{ balance: 10000, apr: 0, payment: 1000 }];
  const financed = compare(debts, { apr: 0, termMonths: 10, feePct: 5, feeAdded: true });
  const upfront = compare(debts, { apr: 0, termMonths: 10, feePct: 5, feeAdded: false });
  near(financed.consolidation.payment, 1050);
  near(financed.consolidation.totalCost, 10500);
  near(upfront.consolidation.payment, 1000);
  near(upfront.consolidation.totalCost, 10500);
  near(upfront.saving, -500);
});

test('a 10000 loan at 7.49% over 36 months, no fee, is a 311.02 payment', () => {
  // r = 0.0749 / 12 = 0.00624167. (1 + r)^36 = 1.251073. Payment = 10000 x r x 1.251073 / 0.251073 = 311.02.
  const r = compare([{ balance: 10000, apr: 20, payment: 300 }], { apr: 7.49, termMonths: 36, feePct: 0, feeAdded: false });
  near(r.consolidation.payment, 311.02);
});

test('a debt whose payment never covers interest reports Infinity months', () => {
  // 1000 at 24% is 20 of interest a month. Paying 10 never reduces the balance.
  const r = payDown(1000, 24, 10);
  assert.equal(r.months, Infinity);
  assert.ok(!Number.isNaN(r.interest));
});

test('no debts gives zero months and zero saving', () => {
  const r = compare([], { apr: 7.49, termMonths: 36, feePct: 5, feeAdded: true });
  assert.equal(r.current.months, 0);
  near(r.owed, 0);
  near(r.saving, 0);
});
