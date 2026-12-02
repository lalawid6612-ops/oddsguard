# Submission pack (draft — NOT submitted; Lala registers & submits herself)

## Pitch video script (≤3 min, per platform guide)

1. **0:00–0:20 — Problem.** "Prediction markets on Solana show you a price.
   They don't tell you if the price is wrong, how risky the market is, or how
   much you should stake. OddsGuard does all three."
2. **0:20–1:10 — Board.** Walk the markets table: model vs market, edge,
   EV/$1, risk score, verdict. Point at a SKIP row: "The most valuable output
   is often 'don't trade' — 3 of these 12 markets are SKIP."
3. **1:10–1:50 — Paper position.** Build a paper position: payout, max loss,
   EV, Kelly. "No wallet, no capital — discipline before money."
4. **1:50–2:30 — pm-AMM simulator.** Drag buy size; compare pm-AMM vs LMSR
   price impact. "This is the curve your trade actually moves against."
5. **2:30–3:00 — Close.** Live devnet panel, tests passing, roadmap:
   plug in a live Solana prediction venue + PREDICT pm-AMM program next.

## Technical video outline (≤5 min, optional per platform guide)

- `src/model.js` tour: every formula, the N/A-never-0 policy, unit tests.
- Data flow: `tools/generate-data.mjs` → `data/markets.json` → board;
  devnet JSON-RPC batch call in `app/app.js`.

## Submission form text (draft)

**Name:** OddsGuard
**One-liner:** Every prediction market, priced three ways — market, model,
and pm-AMM curve — and flagged only when all three disagree in your favour.
Everything else is SKIP.
**Links to include:** GitHub repo (to be created by Lala), live demo URL
(deploy `app/` + `src/` + `data/` as static files), pitch video.
**Track:** Main track only. (The PREDICT pm-AMM sponsor bounty is *not*
targeted: its top judging weight is real trading traction/volume, which
conflicts with our no-capital rule, and our pm-AMM module is a simulator,
not a core integration — claiming it would be dishonest.)
