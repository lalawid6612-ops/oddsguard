# SUBMISSION — FINAL TEXT (copy-paste ready)

Hackathon: Solana **Perps and Prediction Markets** (hackathons.solana.com)
Track: **Main track** · Team: **Solo**
Submissions close: **Tuesday 8 December 2026, 4:00pm ET**
(= Wed 9 Dec 2026, 04:00 WIB)
Prize context (corrected, official page): total pool $51,000; main track
$50,000 — 1st $9,900 / 2nd $9,000 / 3rd $8,500 / 4th $8,000 / 5th $7,500 /
6th $7,100.

Replace the three bracketed placeholders below with your real URLs before
submitting.

---

## Project name

OddsGuard

## One-line pitch

Every prediction market, priced three ways — market, model, and pm-AMM curve — and flagged only when all three disagree in your favour. Everything else is SKIP.

## Links

- GitHub repo: [GitHub repo URL]
- Live demo: [live demo URL]
- Pitch video (≤3 min): [pitch video URL]

## Description

Prediction markets on Solana show you a price. They don't tell you whether
that price is wrong, how risky the market is, or how much you should stake.
OddsGuard is the discipline layer that sits on top of the price: a risk &
edge dashboard that checks every market three ways before suggesting
anything — and whose most common honest answer is "don't trade".

## What it does

- **Markets board (12 markets):** for each market — YES price, a transparent
  model probability, edge, EV per $1, Kelly fraction, a published risk score
  (0–100 with weights shown), and a selective verdict: BUY YES / BUY NO /
  SKIP. On the current board: 4 BUY YES, 5 BUY NO, 3 SKIP.
- **Paper position builder:** pick a market and side, get shares, payout,
  max loss, EV and Kelly sizing — simulation only, no wallet, no capital.
- **pm-AMM price-impact simulator:** an educational implementation of the
  pm-AMM construction (liquidity uniform in probit space; Moallemi &
  Robinson) with price-impact curves compared against LMSR, so a trader can
  see what a trade does to the curve before placing it.
- **Live Solana devnet panel:** real network health, slot and epoch read
  live from the public devnet RPC.

## How it uses Solana / devnet

OddsGuard is built for Solana prediction markets: the dashboard reads
Solana devnet live today via the public JSON-RPC endpoint
(`api.devnet.solana.com`) — health, slot and epoch in the demo are real
network data, not screenshots. The pm-AMM module implements the published
mechanism used by Solana-native prediction venues. No mainnet capital,
wallet or keys are required to run or judge the demo.

## The model (published, no black box)

- Model probability: `clamp(baseRate(category) + 0.5 × clamp(7d price drift, ±0.20), 0.02, 0.98)`
- EV per $1 = `model/price − 1` (positive iff model > price)
- Verdict: BUY YES if edge ≥ +0.03, BUY NO if edge ≤ −0.03, otherwise SKIP
- Kelly fraction: `(model − price) / (1 − price)`, floored at 0
- Risk score 0–100: liquidity 35% · spread 25% · time-to-expiry 20% · price volatility 20%
- Unknown inputs return N/A — never a faked 0
- All math lives in one file (`src/model.js`) covered by 8 passing unit tests

## Features mapped to the judging lenses

| Judging lens | OddsGuard answer |
|---|---|
| Real user & problem | Prediction traders get prices with no risk discipline; OddsGuard is the discipline layer |
| Working end-to-end demo | Board + paper trading + pm-AMM simulator + live devnet status, zero setup, no dependencies |
| Why Solana | Outcome markets and the pm-AMM live on Solana; the dashboard reads Solana devnet live today |
| Quality of execution | One tested model file (8/8 unit tests pass), transparent published formulas, honest labelling of demo data |

## Honesty notes

- Market rows in the demo are **illustrative sample markets** (deterministic
  seeded data, labelled as such in the UI). The devnet panel is live.
- The pm-AMM module is a **simulator** of the published mechanism, not an
  integration with PREDICT's deployed program. For that reason we submit to
  the **main track only** and do **not** claim the PREDICT sponsor bounty
  (its top judging weight is real trading traction/volume, which conflicts
  with our no-capital approach).

## Team

Solo builder.

*Not financial advice. Sample markets are illustrative.*
