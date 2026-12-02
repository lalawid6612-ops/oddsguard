const test = require('node:test');
const assert = require('node:assert');
const M = require('../src/model.js');

test('impliedProb clamps and passes through', () => {
  assert.strictEqual(M.impliedProb(0.5), 0.5);
  assert.strictEqual(M.impliedProb(null), null);
});

test('EV per dollar: positive iff model > price', () => {
  assert.ok(Math.abs(M.evPerDollar(0.6, 0.5) - 0.2) < 1e-9);
  assert.ok(M.evPerDollar(0.4, 0.5) < 0);
  assert.strictEqual(M.evPerDollar(null, 0.5), null);
});

test('Kelly is 0 when no edge, positive with edge', () => {
  assert.strictEqual(M.kellyFraction(0.4, 0.5), 0);
  assert.ok(Math.abs(M.kellyFraction(0.6, 0.5) - 0.2) < 1e-9);
});

test('verdict is selective: small edges are SKIP', () => {
  assert.strictEqual(M.verdict(0.51, 0.5).action, 'SKIP');
  assert.strictEqual(M.verdict(0.6, 0.5).action, 'BUY YES');
  assert.strictEqual(M.verdict(0.4, 0.5).action, 'BUY NO');
});

test('riskScore returns null (N/A) on unknown input, never a fake 0', () => {
  assert.strictEqual(M.riskScore({ liquidityUsd: null, spread: 0.01, hoursToExpiry: 100, history: [0.5, 0.51] }), null);
  const s = M.riskScore({ liquidityUsd: 1e6, spread: 0.01, hoursToExpiry: 200, history: [0.5, 0.51, 0.49, 0.5] });
  assert.ok(s >= 0 && s <= 100);
});

test('normal CDF / inverse round-trip', () => {
  assert.ok(Math.abs(M.normCdf(0) - 0.5) < 1e-6);
  assert.ok(Math.abs(M.normCdf(1.96) - 0.975) < 1e-3);
  for (const p of [0.1, 0.3, 0.5, 0.7, 0.9]) {
    assert.ok(Math.abs(M.normCdf(M.normInv(p)) - p) < 1e-3, `roundtrip ${p}`);
  }
});

test('pm-AMM price rises with buy size and stays in (0,1)', () => {
  const p0 = M.pmAmmPrice(0.5, 0, 10000);
  const p1 = M.pmAmmPrice(0.5, 1000, 10000);
  const p2 = M.pmAmmPrice(0.5, 5000, 10000);
  assert.ok(Math.abs(p0 - 0.5) < 1e-6);
  assert.ok(p1 > p0 && p2 > p1 && p2 < 1);
  // Deeper liquidity => less impact for the same trade
  assert.ok(M.pmAmmPrice(0.5, 1000, 100000) < p1);
});

test('LMSR price is a probability', () => {
  assert.ok(Math.abs(M.lmsrPrice(0, 0, 100) - 0.5) < 1e-9);
  assert.ok(M.lmsrPrice(50, 0, 100) > 0.5);
});
