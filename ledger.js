/**
 * Corner Analytics — Bet Ledger Analytics, Calibration & Equity Curve Module (v85.36)
 */
(function (global) {
  "use strict";

  const C = global.CornerConfig;

  function renderCalibration(logs, els, ledgerCalOpen) {
    const wrapEl = document.getElementById("trackerCalibrationWrap");
    const toggleTxt = document.getElementById("ledgerCalToggleText");
    const chevronEl = document.getElementById("ledgerCalChevron");
    const toggleBtn = document.getElementById("toggleLedgerCalBtn");
    if (!els.trackerCalibration || !wrapEl) return;
    const decisive = (logs || []).filter((it) => it && (it.result === "won" || it.result === "lost"));
    if (decisive.length === 0) {
      wrapEl.style.display = "none";
      els.trackerCalibration.style.display = "none";
      els.trackerCalibration.innerHTML = "";
      return;
    }
    const buckets = [
      { label: "<58% Lean", min: 0, max: 58, items: [] },
      { label: "58–64.9% Pick", min: 58, max: 65, items: [] },
      { label: "65–69.9% Strong", min: 65, max: 70, items: [] },
      { label: "70%+ Signal 70", min: 70, max: 101, items: [] },
    ];
    let brierSum = 0, totalModelProb = 0, totalWins = 0;
    decisive.forEach((it) => {
      const pPct = Math.min(99.9, Math.max(0.1, Number(it.probPct) || 50));
      const p = pPct / 100;
      const y = it.result === "won" ? 1 : 0;
      brierSum += (p - y) * (p - y);
      totalModelProb += pPct;
      totalWins += y;
      const b = buckets.find((bk) => pPct >= bk.min && pPct < bk.max) || buckets[0];
      b.items.push(it);
    });
    const brier = brierSum / decisive.length;
    const avgModel = totalModelProb / decisive.length;
    const actualWr = (totalWins / decisive.length) * 100;
    const gap = actualWr - avgModel;
    wrapEl.style.display = "";
    if (toggleTxt) toggleTxt.textContent = `Model Calibration & Brier Score Breakdown (${decisive.length} decisive · Brier ${brier.toFixed(3)})`;
    if (chevronEl) chevronEl.textContent = ledgerCalOpen ? "▾" : "▸";
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", ledgerCalOpen ? "true" : "false");
    els.trackerCalibration.style.display = ledgerCalOpen ? "block" : "none";
    if (!ledgerCalOpen) return;
    const cardsHtml = buckets.map((bk) => {
      const n = bk.items.length;
      if (n === 0) return `<div class="cal-bucket"><div class="cal-bucket-top"><span class="cal-bucket-tier">${bk.label}</span><span>0 bets</span></div><div class="cal-bucket-nums" style="color:var(--muted);">-</div><div class="cal-bucket-sub">No settled data</div></div>`;
      const w = bk.items.filter((x) => x.result === "won").length;
      const wr = (w / n) * 100;
      const avgP = bk.items.reduce((acc, x) => acc + (Number(x.probPct) || 50), 0) / n;
      const diff = wr - avgP;
      const staked = bk.items.reduce((acc, x) => acc + Math.max(0, Number(x.stake) || 0), 0);
      const pnl = bk.items.reduce((acc, x) => acc + (x.result === "won" ? Math.max(0, Number(x.stake) || 0) * (Math.max(1, Number(x.odds) || 1) - 1) : -Math.max(0, Number(x.stake) || 0)), 0);
      const roi = staked > 0 ? (pnl / staked) * 100 : 0;
      const diffCls = diff >= -3 ? "text-pos" : "text-neg";
      return `<div class="cal-bucket"><div class="cal-bucket-top"><span class="cal-bucket-tier">${bk.label}</span><span>${w}/${n}</span></div><div class="cal-bucket-nums"><span>${wr.toFixed(1)}%</span><span class="cal-bucket-sub ${diffCls}">(${diff >= 0 ? "+" : ""}${diff.toFixed(1)}%)</span></div><div class="cal-bucket-sub">Model ${avgP.toFixed(1)}% · ROI ${roi >= 0 ? "+" : ""}${roi.toFixed(1)}%</div></div>`;
    }).join("");
    els.trackerCalibration.innerHTML = `<div class="cal-grid">${cardsHtml}</div><div class="cal-advice"><strong>Gap:</strong> ${gap >= 0 ? "+" : ""}${gap.toFixed(1)}% vs model average.</div>`;
  }

  function extractLogChronoKey(it, chronoFallbackIdx) {
    const lid = String((it && it.logId) || "");
    const m = lid.match(/^log_([0-9a-z]{7,11})_/i);
    if (m) {
      const ts = parseInt(m[1], 36);
      if (Number.isFinite(ts) && ts > 1500000000000) return ts;
    }
    const dStr = String((it && it.date) || "").trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(dStr)) {
      const ms = Date.parse(`${dStr}T00:00:00+07:00`);
      if (Number.isFinite(ms)) return ms + chronoFallbackIdx;
    }
    const dmy = dStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (dmy) {
      const ms = Date.parse(`${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}T00:00:00+07:00`);
      if (Number.isFinite(ms)) return ms + chronoFallbackIdx;
    }
    return chronoFallbackIdx;
  }

  function renderTrackerEquityCurve(logs, els) {
    if (!els.trackerEquityWrap || !els.trackerEquityChart || !els.trackerRiskPills) return;
    const totalLen = Array.isArray(logs) ? logs.length : 0;
    const settled = (logs || [])
      .map((it, idx) => ({ it, idx, key: extractLogChronoKey(it, totalLen - 1 - idx) }))
      .filter((x) => x.it && (x.it.result === "won" || x.it.result === "lost" || x.it.result === "push"))
      .sort((a, b) => (a.key !== b.key ? a.key - b.key : (totalLen - 1 - a.idx) - (totalLen - 1 - b.idx)))
      .map((x) => x.it);

    if (settled.length < 2) {
      els.trackerEquityWrap.style.display = "none";
      return;
    }

    let cum = 0;
    let peak = 0;
    let maxDd = 0;
    let curStreak = 0;
    let curType = "";
    let bestWinStreak = 0;
    let worstLossStreak = 0;
    const pts = [0];

    settled.forEach((it) => {
      const st = Math.max(0, Number(it.stake) || 0);
      const od = Math.max(1, Number(it.odds) || 1);
      if (it.result === "won") {
        cum += st * (od - 1);
        curStreak = curType === "W" ? curStreak + 1 : 1;
        curType = "W";
        if (curStreak > bestWinStreak) bestWinStreak = curStreak;
      } else if (it.result === "lost") {
        cum -= st;
        curStreak = curType === "L" ? curStreak + 1 : 1;
        curType = "L";
        if (curStreak > worstLossStreak) worstLossStreak = curStreak;
      }
      if (cum > peak) peak = cum;
      const dd = peak - cum;
      if (dd > maxDd) maxDd = dd;
      pts.push(cum);
    });

    const minY = Math.min(0, ...pts);
    const maxY = Math.max(0, ...pts);
    const spanY = Math.max(1, maxY - minY);
    const W = 520;
    const H = 112;
    const padX = 8;
    const padY = 12;
    const plotW = W - padX * 2;
    const plotH = H - padY * 2;

    const toX = (i) => padX + (i / Math.max(1, pts.length - 1)) * plotW;
    const toY = (v) => padY + (1 - (v - minY) / spanY) * plotH;
    const zeroY = toY(0).toFixed(1);
    const polyPts = pts.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(" ");
    const areaPts = `${padX},${zeroY} ${polyPts} ${toX(pts.length - 1).toFixed(1)},${zeroY}`;
    const lineColor = cum >= 0 ? "#34d399" : "#fb7185";
    const fillColor = cum >= 0 ? "rgba(16,185,129,0.14)" : "rgba(244,63,94,0.14)";

    els.trackerEquityChart.innerHTML = `
      <svg class="equity-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="Cumulative PnL curve">
        <line x1="${padX}" y1="${zeroY}" x2="${W - padX}" y2="${zeroY}" stroke="rgba(255,255,255,0.18)" stroke-dasharray="3,3" stroke-width="1" />
        <polygon points="${areaPts}" fill="${fillColor}" />
        <polyline points="${polyPts}" fill="none" stroke="${lineColor}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" />
        <circle cx="${toX(pts.length - 1).toFixed(1)}" cy="${toY(cum).toFixed(1)}" r="3.4" fill="${lineColor}" />
      </svg>`;

    const ddTxt = maxDd > 0 ? `-${maxDd.toLocaleString("en-US", { maximumFractionDigits: 0 })}` : "0";
    const curStreakTxt = curType ? `${curStreak}${curType}` : "-";
    const curCls = curType === "W" ? "is-pos" : curType === "L" ? "is-neg" : "";
    els.trackerRiskPills.innerHTML = `
      <span class="risk-pill ${maxDd > 0 ? "is-neg" : ""}" title="Largest peak-to-trough drop">Max DD: ${ddTxt}</span>
      <span class="risk-pill ${curCls}" title="Current settled streak">Streak: ${curStreakTxt}</span>
      <span class="risk-pill" title="Best win / worst loss streak">Best: ${bestWinStreak}W / ${worstLossStreak}L</span>`;
    els.trackerEquityWrap.style.display = "";
  }

  global.CornerLedger = {
    renderCalibration,
    renderTrackerEquityCurve,
  };
})(window);
