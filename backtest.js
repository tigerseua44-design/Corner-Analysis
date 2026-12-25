/**
 * Corner Analytics — Backtest Renderers & Helpers Module (v85.37)
 */
(function (global) {
  "use strict";

  const C = global.CornerConfig;

  function renderPastModelCell(item, renderSignalBadge) {
    if (item && item.signal) {
      return renderSignalBadge(item.signal);
    }
    const isOver = item && item.leanSide === "over";
    const dir = isOver ? "OVER" : "UNDER";
    const subCls = isOver ? "pick-sub58-over" : "pick-sub58-under";
    return `<span class="pick-badge pick-sub58 ${subCls}"><span class="lean-prefix">Lean</span><span>${dir} &middot; 50.0%</span></span>`;
  }

  function renderPastResultHtml(item) {
    const delTitle = item.isCustom
      ? "Remove custom match & delete from Past_Backtest"
      : "Hide/remove match from Backtest & delete from Past_Backtest";
    const delBtn = `<button type="button" class="past-del-btn" data-past-del="${C.escapeHtml(item.fx.id)}" title="${delTitle}" aria-label="${delTitle}">&times;</button>`;
    if (!item.hasActual) {
      return `<div class="past-res-wrap"><span class="hint">Pending</span>${delBtn}</div>`;
    }
    const diffSign = item.diffLambda >= 0 ? "+" : "";
    const errHtml = `<span class="past-err-note">(${diffSign}${item.diffLambda.toFixed(1)} vs &lambda;)</span>`;
    if (item.hasActual && item.leanHit === null) {
      return `<div class="past-res-wrap"><span class="past-verdict-pill past-lean-tag">PUSH</span>${errHtml}${delBtn}</div>`;
    }
    if (item.signal && item.signal.isPick) {
      const cls = item.leanHit ? "past-hit" : "past-miss";
      const txt = item.leanHit ? "HIT" : "MISS";
      return `<div class="past-res-wrap"><span class="past-verdict-pill ${cls}">${txt}</span>${errHtml}${delBtn}</div>`;
    }
    const leanTxt = item.leanHit ? "Lean Hit" : "Lean Miss";
    const leanVerdictCls = item.leanHit ? "past-lean-tag past-lean-hit" : "past-lean-tag past-lean-miss";
    return `<div class="past-res-wrap"><span class="past-verdict-pill ${leanVerdictCls}">${leanTxt}</span>${errHtml}${delBtn}</div>`;
  }

  global.CornerBacktest = {
    renderPastModelCell,
    renderPastResultHtml,
  };
})(window);
