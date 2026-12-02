/* OddsGuard dashboard logic. All math comes from ../src/model.js (tested). */
'use strict';

const fmtPct = (x) => (x === null || x === undefined ? 'N/A' : (x * 100).toFixed(1) + '%');
const fmtUsd = (x) => (x === null || x === undefined ? 'N/A' : '$' + Math.round(x).toLocaleString('en-US'));
const fmtSigned = (x) => (x === null || x === undefined ? 'N/A' : (x >= 0 ? '+' : '') + x.toFixed(3));

let MARKETS = [];

function sparkline(history) {
  const w = 90, h = 24, min = Math.min(...history), max = Math.max(...history), rng = max - min || 1;
  const pts = history.map((v, i) => `${((i / (history.length - 1)) * w).toFixed(1)},${(h - ((v - min) / rng) * (h - 2) - 1).toFixed(1)}`).join(' ');
  return `<svg class="spark" width="${w}" height="${h}"><polyline points="${pts}" fill="none" stroke="#7dd3fc" stroke-width="1.5"/></svg>`;
}

function enrich(m) {
  const model = modelProb(m.category, m.history);
  const v = verdict(model, m.yesPrice);
  const risk = riskScore(m);
  return {
    ...m, model,
    edge: v.edge, action: v.action,
    evYes: evPerDollar(model, m.yesPrice),
    kellyYes: kellyFraction(model, m.yesPrice),
    risk, band: riskBand(risk),
  };
}

function renderBoard() {
  const tb = document.querySelector('#board tbody');
  tb.innerHTML = MARKETS.map((m) => {
    const cls = m.action === 'BUY YES' ? 'buy-yes' : m.action === 'BUY NO' ? 'buy-no' : 'skip';
    const rcls = m.band === 'HIGH' ? 'risk-high' : m.band === 'MEDIUM' ? 'risk-med' : 'risk-low';
    return `<tr>
      <td>${m.question}<br><span class="note">${m.category} · liq ${fmtUsd(m.liquidityUsd)} · vol24h ${fmtUsd(m.volume24hUsd)} · expires in ${m.hoursToExpiry}h</span></td>
      <td>${fmtPct(m.yesPrice)}</td><td>${fmtPct(m.model)}</td>
      <td>${m.edge === null ? 'N/A' : fmtSigned(m.edge)}</td>
      <td>${m.evYes === null ? 'N/A' : fmtSigned(m.evYes)}</td>
      <td>${fmtPct(m.kellyYes)}</td>
      <td class="${rcls}">${m.risk === null ? 'N/A' : m.risk + ' ' + m.band}</td>
      <td class="${cls}">${m.action}</td>
      <td>${sparkline(m.history)}</td></tr>`;
  }).join('');
}

function renderPaper() {
  const sel = document.getElementById('pp-market');
  const m = MARKETS[Number(sel.value) || 0];
  if (!m) return;
  const side = document.getElementById('pp-side').value;
  const stake = Math.max(1, Number(document.getElementById('pp-stake').value) || 0);
  const price = side === 'YES' ? m.yesPrice : 1 - m.yesPrice;
  const model = side === 'YES' ? m.model : (m.model === null ? null : 1 - m.model);
  const shares = stake / price;
  const ev = evPerDollar(model, price);
  const kelly = kellyFraction(model, price);
  document.getElementById('pp-out').textContent =
    `${m.question}\nSide ${side} @ ${fmtPct(price)} (model ${fmtPct(model)})\n` +
    `Stake ${fmtUsd(stake)} -> ${shares.toFixed(2)} shares\n` +
    `Payout if ${side} wins: ${fmtUsd(shares)} (profit ${fmtUsd(shares - stake)}) · Max loss: ${fmtUsd(stake)}\n` +
    `EV per $1: ${ev === null ? 'N/A' : fmtSigned(ev)} · Kelly stake fraction: ${fmtPct(kelly)}` +
    (ev !== null && ev <= 0 ? `\nModel says NO EDGE at this price — the disciplined action is SKIP.` : '');
}

function drawAmm() {
  const p0 = Number(document.getElementById('amm-p0').value) / 100;
  const L = Number(document.getElementById('amm-l').value);
  const x = Number(document.getElementById('amm-x').value);
  document.getElementById('amm-p0-v').textContent = p0.toFixed(2);
  document.getElementById('amm-l-v').textContent = L.toLocaleString('en-US');
  document.getElementById('amm-x-v').textContent = x.toLocaleString('en-US');

  const cv = document.getElementById('amm-chart'), ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height, pad = 34;
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = '#22304a'; ctx.fillStyle = '#8b98a9'; ctx.font = '11px monospace';
  for (let g = 0; g <= 4; g++) {
    const y = pad + (H - 2 * pad) * (g / 4);
    ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
    ctx.fillText((1 - g / 4).toFixed(2), 2, y + 3);
  }
  const X = (t) => pad + (W - 2 * pad) * t;
  const Y = (p) => pad + (H - 2 * pad) * (1 - p);
  const N = 60;
  const plot = (fn, color) => {
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const t = i / N, px = X(t), py = Y(fn(t * 20000));
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke(); ctx.lineWidth = 1;
  };
  plot((q) => pmAmmPrice(p0, q, L), '#4ade80');            // pm-AMM
  plot((q) => lmsrPrice(q, 0, L), '#f59e0b');               // LMSR comparison
  ctx.fillStyle = '#4ade80'; ctx.fillText('pm-AMM', W - 120, 18);
  ctx.fillStyle = '#f59e0b'; ctx.fillText('LMSR', W - 60, 18);

  const pPm = pmAmmPrice(p0, x, L), pL = lmsrPrice(x, 0, L);
  const avgPm = (() => { let s = 0; const n = 50; for (let i = 1; i <= n; i++) s += pmAmmPrice(p0, (x * i) / n, L); return s / n; })();
  document.getElementById('amm-out').textContent =
    `Buy ${x.toLocaleString('en-US')} YES @ start ${p0.toFixed(2)}, L=${L.toLocaleString('en-US')}\n` +
    `Final price  pm-AMM ${pPm.toFixed(3)} · LMSR ${pL.toFixed(3)}\n` +
    `Avg fill (pm-AMM, numeric integral): ${avgPm.toFixed(3)} -> cost ≈ ${fmtUsd(avgPm * x)}`;
}

async function devnetPanel() {
  const el = document.getElementById('devnet');
  try {
    const res = await fetch('https://api.devnet.solana.com', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify([
        { jsonrpc: '2.0', id: 1, method: 'getSlot' },
        { jsonrpc: '2.0', id: 2, method: 'getEpochInfo' },
        { jsonrpc: '2.0', id: 3, method: 'getHealth' },
      ]),
    });
    const out = await res.json();
    const slot = out.find((r) => r.id === 1)?.result;
    const epoch = out.find((r) => r.id === 2)?.result;
    const health = out.find((r) => r.id === 3)?.result;
    el.textContent = `Solana devnet (live, public RPC): health ${health} · slot ${slot?.toLocaleString('en-US')} · epoch ${epoch?.epoch} · ${epoch?.slotsInEpoch - epoch?.slotIndex} slots left in epoch`;
  } catch (e) {
    el.textContent = 'Solana devnet: public RPC unreachable from this browser right now (offline demo still works — board, paper positions and simulator are client-side).';
  }
}

async function init() {
  try {
    const res = await fetch('../data/markets.json');
    const data = await res.json();
    MARKETS = data.markets.map(enrich);
  } catch (e) {
    document.querySelector('#board tbody').innerHTML = '<tr><td colspan="9">Could not load ../data/markets.json — serve the project folder over HTTP (see README) instead of opening the file directly.</td></tr>';
    return;
  }
  renderBoard();
  const sel = document.getElementById('pp-market');
  sel.innerHTML = MARKETS.map((m, i) => `<option value="${i}">${m.question}</option>`).join('');
  ['pp-market', 'pp-side', 'pp-stake'].forEach((id) => document.getElementById(id).addEventListener('input', renderPaper));
  renderPaper();
  ['amm-p0', 'amm-l', 'amm-x'].forEach((id) => document.getElementById(id).addEventListener('input', drawAmm));
  drawAmm();
  devnetPanel();
}
init();
