# OddsGuard

**Every prediction market, priced three ways — market, model, and pm-AMM curve — and flagged only when all three disagree in your favour. Everything else is SKIP.**

OddsGuard is a risk & edge dashboard for prediction-market traders on Solana.
Prices alone don't tell you whether a trade is good. OddsGuard adds the three
things a disciplined trader checks before touching a market: a transparent
model probability vs the market price (edge & EV), a published risk score,
and honest position sizing (Kelly) — plus a pm-AMM price-impact simulator so
you can see what a trade does to the curve before you place it.

Built for the Solana **Perps and Prediction Markets** hackathon — **main track**
($50,000 prize pool across six places: 1st $9,900 / 2nd $9,000 / 3rd $8,500 /
4th $8,000 / 5th $7,500 / 6th $7,100, judged by the Solana Foundation across
every submission; total hackathon pool $51,000 including a $1,000 sponsor
bounty we do not target). Submissions close Tuesday 8 December 2026,
4:00pm ET.

## Run the demo

No build step, no dependencies, no wallet, no keys:

```bash
cd solana-hackathon
python3 -m http.server 8931
# open http://localhost:8931/app/
```

Run the tests (Node 18+):

```bash
node --test test/model.test.js   # 8 tests, all passing
```

Regenerate the illustrative sample markets (deterministic, seeded):

```bash
node tools/generate-data.mjs
```

## What's inside

| Piece | Where | Notes |
|---|---|---|
| Markets board | `app/` | 12 sample markets: YES price, model prob, edge, EV/$1, Kelly, risk score + band, verdict (BUY YES / BUY NO / SKIP), 30d sparkline |
| Paper position builder | `app/` | Pick a market & side, get shares, payout, max loss, EV, Kelly fraction. Simulation only — no wallet, no capital |
| pm-AMM simulator | `app/` + `src/model.js` | Educational implementation of the pm-AMM construction (liquidity uniform in probit space, Moallemi & Robinson); price-impact curves vs LMSR |
| Live Solana devnet panel | `app/app.js` | Real data: health, slot, epoch from the public devnet RPC (`api.devnet.solana.com`) |
| Model | `src/model.js` | All math in one tested file. Unknown inputs → `null` → rendered **N/A**, never faked as 0 |

**Honesty labels:** market rows are *illustrative sample markets* (seeded demo
data, labelled in the UI). The devnet panel is live. The pm-AMM module is a
simulator of the published mechanism, **not** yet an integration with PREDICT's
deployed program — venue integration is the post-hackathon roadmap.

## The published model (no black box)

- **Model probability:** `clamp(baseRate(category) + 0.5 × clamp(7d price drift, ±0.20), 0.02, 0.98)`
- **Edge / EV:** `EV per $1 = model/price − 1` (positive iff model > price)
- **Verdict:** BUY YES if edge ≥ +0.03, BUY NO if edge ≤ −0.03, otherwise **SKIP** — selective participation is the product
- **Kelly fraction:** `(model − price) / (1 − price)`, floored at 0
- **Risk score 0–100:** liquidity 35% · spread 25% · time-to-expiry 20% · price volatility 20% (formulas in `src/model.js`)

## Feature → judging-criteria map

The platform's main-track judging (per hackathons.solana.com's guide and its
previous hackathon on the same platform) rewards a real user/problem, a
working end-to-end demo, a reason the product belongs on Solana, and quality
of execution; Foundation judges score submissions 1–10.

| Judging lens | OddsGuard answer |
|---|---|
| Real user & problem | Prediction traders get prices with no risk discipline; OddsGuard is the discipline layer |
| Working end-to-end demo | This repo: board + paper trading + pm-AMM simulator + live devnet status, zero setup |
| Why Solana | Outcome tokens & the pm-AMM live on Solana; dashboard reads Solana devnet live today, venue integration is the roadmap |
| Quality of execution | One tested model file (8 unit tests), transparent formulas, N/A-never-0 data policy, honest labelling of demo data |

## License & reuse

Original code, MIT (see `LICENSE`). No third-party code is bundled. Design
patterns were informed by public, license-clean references (e.g. the
scoring-transparency pattern); the pm-AMM formulas implement the published
paper, cited above.

*Not financial advice. Sample markets are illustrative.*
