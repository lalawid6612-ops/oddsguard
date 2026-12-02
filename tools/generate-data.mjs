/*
 * Deterministic sample-market generator (seeded PRNG, no dependencies).
 * These are ILLUSTRATIVE markets for the demo — clearly labelled in the UI.
 * Regenerate with: node tools/generate-data.mjs
 * Live Solana devnet data in the app comes from the public devnet RPC.
 */
import { writeFileSync } from 'node:fs';

let s = 20261201;
function rnd() {
  s = (s * 1103515245 + 12345) % 2147483648;
  return s / 2147483648;
}

const DEFS = [
  ['SOL closes above $250 on 31 Dec 2026?', 'crypto', 0.62, 2400000, 0.008, 720],
  ['BTC dominance above 55% at year-end?', 'crypto', 0.44, 1800000, 0.010, 700],
  ['Fed cuts rates at the Dec 2026 FOMC meeting?', 'macro', 0.58, 3200000, 0.006, 260],
  ['US CPI prints below 2.5% YoY in Dec 2026?', 'macro', 0.39, 950000, 0.012, 500],
  ['Next Solana network upgrade ships before 1 Feb 2027?', 'tech', 0.71, 640000, 0.015, 1000],
  ['A Solana ETF sees >$100M net inflow in Dec 2026?', 'crypto', 0.33, 480000, 0.018, 620],
  ['Team Liquid wins the Dec 2026 regional final?', 'sports', 0.52, 210000, 0.020, 96],
  ['Championship match goes to a deciding game 5?', 'sports', 0.47, 150000, 0.022, 90],
  ['Indonesia wins its Dec 2026 AFF fixture?', 'sports', 0.55, 120000, 0.025, 72],
  ['Global mean temp anomaly exceeds 1.5C for 2026?', 'climate', 0.66, 380000, 0.009, 744],
  ['New prime minister confirmed before 15 Dec 2026?', 'politics', 0.28, 720000, 0.014, 330],
  ['Major AI model release before Christmas 2026?', 'tech', 0.77, 890000, 0.011, 570],
];

const markets = DEFS.map(([question, category, start, liquidityUsd, spread, hours], i) => {
  const history = [];
  let p = Math.max(0.05, Math.min(0.95, start - 0.08 + rnd() * 0.05));
  for (let d = 0; d < 30; d++) {
    p += (rnd() - 0.47) * 0.03;
    p = Math.max(0.03, Math.min(0.97, p));
    history.push(Math.round(p * 1000) / 1000);
  }
  // Anchor the final point near the intended current price
  history[29] = start;
  return {
    id: `mkt-${i + 1}`,
    question,
    category,
    yesPrice: start,
    history,
    liquidityUsd,
    volume24hUsd: Math.round(liquidityUsd * (0.05 + rnd() * 0.3)),
    spread,
    hoursToExpiry: hours,
    venue: 'demo',
  };
});

writeFileSync(new URL('../data/markets.json', import.meta.url), JSON.stringify({ generated: '2026-12-01', illustrative: true, markets }, null, 2));
console.log(`wrote ${markets.length} markets`);
