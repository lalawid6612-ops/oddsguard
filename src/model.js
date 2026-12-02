/*
 * OddsGuard — transparent prediction-market model.
 * Original code, MIT licensed (see LICENSE). No third-party code copied.
 *
 * Every formula used by the dashboard lives here, is unit-tested
 * (test/model.test.js), and is documented in the UI. Unknown inputs are
 * represented as null and rendered as "N/A" — never silently faked as 0.
 * (Transparency pattern: publish the rules, show your work.)
 */

// ---------- basic probability / EV math ----------

/** Implied probability from a YES price in (0,1). Prices are probabilities. */
function impliedProb(yesPrice) {
  if (yesPrice === null || yesPrice === undefined) return null;
  return Math.min(0.999, Math.max(0.001, yesPrice));
}

/**
 * Expected value per $1 staked buying YES shares at price p when the true
 * probability is m: you receive 1/p dollars if YES resolves true.
 * EV = m/p - 1. Positive iff m > p.
 */
function evPerDollar(modelProb, price) {
  if (modelProb === null || price === null || price <= 0) return null;
  return modelProb / price - 1;
}

/** Kelly fraction for a binary contract bought at price p with model prob m. */
function kellyFraction(modelProb, price) {
  if (modelProb === null || price === null || price >= 1) return null;
  const f = (modelProb - price) / (1 - price);
  return Math.max(0, f);
}

/**
 * Rule-based model probability. Published rule (also shown in the UI):
 *   model = clamp( baseRate(category)
 *                   + momentumWeight * clamp(7d drift of the price series, -0.20, +0.20),
 *                   0.02, 0.98 )
 * The market price is deliberately NOT an input except through its own
 * history drift — the model is a base-rate anchor, not an echo of the price.
 */
const BASE_RATES = {
  crypto: 0.50,
  macro: 0.45,
  sports: 0.50,
  tech: 0.55,
  politics: 0.48,
  climate: 0.60,
};
const MOMENTUM_WEIGHT = 0.5;

function modelProb(category, history) {
  const base = BASE_RATES[category];
  if (base === undefined || !history || history.length < 8) return null;
  const recent = history.slice(-7);
  const drift = recent[recent.length - 1] - recent[0];
  const capped = Math.max(-0.2, Math.min(0.2, drift));
  return Math.max(0.02, Math.min(0.98, base + MOMENTUM_WEIGHT * capped));
}

// ---------- risk score (weights published in UI & README) ----------

const RISK_WEIGHTS = { liquidity: 0.35, spread: 0.25, expiry: 0.2, volatility: 0.2 };

function stdev(xs) {
  if (!xs || xs.length < 2) return null;
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  return Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length);
}

/**
 * Risk score 0..100 (higher = riskier). Components are each 0..100:
 *  - liquidity: log-scaled, $5k -> ~100 risk, $5M -> ~0 risk
 *  - spread: quoted spread in probability points x10
 *  - expiry: <24h -> 100, >30d -> 0 (linear in log-hours between)
 *  - volatility: stdev of daily price changes, 0.10 -> 100
 * Returns null if any component is unknown (rendered N/A, never 0).
 */
function riskScore(market) {
  const { liquidityUsd, spread, hoursToExpiry, history } = market;
  if ([liquidityUsd, spread, hoursToExpiry].some((v) => v === null || v === undefined)) return null;
  const changes = [];
  if (history && history.length > 1) {
    for (let i = 1; i < history.length; i++) changes.push(history[i] - history[i - 1]);
  }
  const vol = stdev(changes);
  if (vol === null) return null;

  const liqRisk = Math.max(0, Math.min(100, 100 - ((Math.log10(liquidityUsd) - Math.log10(5000)) / (Math.log10(5000000) - Math.log10(5000))) * 100));
  const spreadRisk = Math.max(0, Math.min(100, spread * 1000));
  const expiryRisk = Math.max(0, Math.min(100, 100 - ((Math.log10(Math.max(1, hoursToExpiry)) - Math.log10(24)) / (Math.log10(720) - Math.log10(24))) * 100));
  const volRisk = Math.max(0, Math.min(100, (vol / 0.1) * 100));

  return Math.round(
    RISK_WEIGHTS.liquidity * liqRisk +
      RISK_WEIGHTS.spread * spreadRisk +
      RISK_WEIGHTS.expiry * expiryRisk +
      RISK_WEIGHTS.volatility * volRisk
  );
}

function riskBand(score) {
  if (score === null) return 'N/A';
  if (score < 35) return 'LOW';
  if (score < 65) return 'MEDIUM';
  return 'HIGH';
}

// ---------- verdict: selective participation (skip is a valid output) ----------

const EDGE_THRESHOLD = 0.03; // 3 probability points — published in the UI

function verdict(model, marketPrice) {
  if (model === null || marketPrice === null) return { action: 'N/A', edge: null };
  const edge = model - marketPrice;
  if (edge >= EDGE_THRESHOLD) return { action: 'BUY YES', edge };
  if (edge <= -EDGE_THRESHOLD) return { action: 'BUY NO', edge };
  return { action: 'SKIP', edge };
}

// ---------- pm-AMM style pricing simulator ----------
// Educational implementation of the pm-AMM construction (Moallemi &
// Robinson, Paradigm): liquidity is uniform in *probit* space, so the price
// after trading x outcome tokens against a pool with liquidity parameter L is
//   p(x) = Phi( Phi^-1(p0) + x / (L * phi(Phi^-1(p0))) )
// This is a simulator of the published mechanism, NOT an integration with
// PREDICT's deployed program (see STATUS.md "What remains").

function erf(x) {
  // Abramowitz & Stegun 7.1.26, |error| <= 1.5e-7
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return sign * y;
}

function normCdf(x) {
  return 0.5 * (1 + erf(x / Math.SQRT2));
}

function normPdf(x) {
  return Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);
}

function normInv(p) {
  // Acklam's approximation to the inverse normal CDF
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  const a = [-3.969683028665376e01, 2.209460984245205e02, -2.759285104469687e02, 1.383577518672690e02, -3.066479806614716e01, 2.506628277459239e00];
  const b = [-5.447609879822406e01, 1.615858368580409e02, -1.556989798598866e02, 6.680131188771972e01, -1.328068155288572e01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e00, -2.549732539343734e00, 4.374664141464968e00, 2.938163982698783e00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e00, 3.754408661907416e00];
  const plow = 0.02425, phigh = 1 - plow;
  let q, r;
  if (p < plow) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p <= phigh) {
    q = p - 0.5;
    r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  q = Math.sqrt(-2 * Math.log(1 - p));
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
}

/** pm-AMM price of YES after buying `tradeSize` YES tokens. */
function pmAmmPrice(p0, tradeSize, liquidityL) {
  if (p0 === null || !(liquidityL > 0)) return null;
  const z = normInv(Math.min(0.999, Math.max(0.001, p0)));
  const dz = tradeSize / (liquidityL * normPdf(z));
  return Math.min(0.999, Math.max(0.001, normCdf(z + dz)));
}

/** LMSR price for comparison: p = e^(qYes/L) / (e^(qYes/L) + e^(qNo/L)). */
function lmsrPrice(qYes, qNo, liquidityL) {
  const a = Math.exp(qYes / liquidityL);
  const b = Math.exp(qNo / liquidityL);
  return a / (a + b);
}

// Export for Node tests; harmless in the browser.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    impliedProb, evPerDollar, kellyFraction, modelProb, riskScore, riskBand,
    verdict, pmAmmPrice, lmsrPrice, normCdf, normInv, stdev,
    BASE_RATES, RISK_WEIGHTS, EDGE_THRESHOLD,
  };
}
