(function () {
  "use strict";

  const M = window.CornerModel;
  const D = window.CornerData || { LEAGUES: {}, UPCOMING_FIXTURES: [] };
  const STORAGE_KEY = "corneredge_logs_v1";
  const PREFS_KEY = "corneredge_prefs_v1";

  function loadPrefs() {
    try {
      return JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") || {};
    } catch {
      return {};
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          oddsFormat: els.oddsFormat.value,
          bankroll: els.bankroll.value,
          blendMode: els.blendMode.value,
          distMode: els.distMode.value,
          varMultiplier: els.varMultiplier.value,
          fhShare: els.fhShare.value,
          groupByLeague,
          hidePass,
        })
      );
    } catch {}
  }

  const LEAGUE_DEFAULTS = {
    bundesliga: { home: 5.65, away: 4.70 },
    bundesliga2: { home: 5.77, away: 5.24 },
    epl: { home: 5.80, away: 4.65 },
    laliga: { home: 5.50, away: 4.30 },
    segunda: { home: 5.26, away: 4.29 },
    seriea: { home: 5.30, away: 4.30 },
    ligue1: { home: 4.77, away: 4.38 },
    ucl: { home: 5.20, away: 4.30 },
    uel: { home: 5.67, away: 4.05 },
    uecl: { home: 5.30, away: 4.35 },
    eredivisie: { home: 5.70, away: 4.40 },
    championship: { home: 5.20, away: 5.20 },
    j1: { home: 5.15, away: 4.31 },
    aleague: { home: 5.21, away: 4.26 },
  };

  const els = {
    leaguePreset: document.getElementById("leaguePreset"),
    lgHomeAvg: document.getElementById("lgHomeAvg"),
    lgAwayAvg: document.getElementById("lgAwayAvg"),
    homeName: document.getElementById("homeName"),
    homeFor: document.getElementById("homeFor"),
    homeAgainst: document.getElementById("homeAgainst"),
    homeMod: document.getElementById("homeMod"),
    homeModLabel: document.getElementById("homeModLabel"),
    awayName: document.getElementById("awayName"),
    awayFor: document.getElementById("awayFor"),
    awayAgainst: document.getElementById("awayAgainst"),
    awayMod: document.getElementById("awayMod"),
    awayModLabel: document.getElementById("awayModLabel"),
    blendMode: document.getElementById("blendMode"),
    distMode: document.getElementById("distMode"),
    varMultiplier: document.getElementById("varMultiplier"),
    dispField: document.getElementById("dispField"),
    fhShare: document.getElementById("fhShare"),
    matchNote: document.getElementById("matchNote"),
    modelBadge: document.getElementById("modelBadge"),
    kpiHomeLabel: document.getElementById("kpiHomeLabel"),
    kpiHomeVal: document.getElementById("kpiHomeVal"),
    kpiAwayLabel: document.getElementById("kpiAwayLabel"),
    kpiAwayVal: document.getElementById("kpiAwayVal"),
    kpiTotalVal: document.getElementById("kpiTotalVal"),
    kpiModeRange: document.getElementById("kpiModeRange"),
    distChart: document.getElementById("distChart"),
    tabContent: document.getElementById("tabContent"),
    liveControlBox: document.getElementById("liveControlBox"),
    liveStateBadge: document.getElementById("liveStateBadge"),
    liveScope: document.getElementById("liveScope"),
    liveMinute: document.getElementById("liveMinute"),
    liveCorners: document.getElementById("liveCorners"),
    liveHomeScore: document.getElementById("liveHomeScore"),
    liveAwayScore: document.getElementById("liveAwayScore"),
    liveFavMode: document.getElementById("liveFavMode"),
    liveTempoAdj: document.getElementById("liveTempoAdj"),
    liveTempoLabel: document.getElementById("liveTempoLabel"),
    liveRemVal: document.getElementById("liveRemVal"),
    liveProjVal: document.getElementById("liveProjVal"),
    evMarket: document.getElementById("evMarket"),
    evSide: document.getElementById("evSide"),
    evLine: document.getElementById("evLine"),
    oddsFormat: document.getElementById("oddsFormat"),
    evOdds: document.getElementById("evOdds"),
    bankroll: document.getElementById("bankroll"),
    evModelProb: document.getElementById("evModelProb"),
    evModelSub: document.getElementById("evModelSub"),
    evImpliedProb: document.getElementById("evImpliedProb"),
    evImpliedSub: document.getElementById("evImpliedSub"),
    evValue: document.getElementById("evValue"),
    evValueSub: document.getElementById("evValueSub"),
    evStake: document.getElementById("evStake"),
    evStakeSub: document.getElementById("evStakeSub"),
    evVerdict: document.getElementById("evVerdict"),
    saveLogBtn: document.getElementById("saveLogBtn"),
    trackerSummary: document.getElementById("trackerSummary"),
    trackerBody: document.getElementById("trackerBody"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    importCsvInput: document.getElementById("importCsvInput"),
    clearLogBtn: document.getElementById("clearLogBtn"),
    homeTeamSelect: document.getElementById("homeTeamSelect"),
    awayTeamSelect: document.getElementById("awayTeamSelect"),
    fixtureSearch: document.getElementById("fixtureSearch"),
    matchCountBadge: document.getElementById("matchCountBadge"),
    signalSummaryBadge: document.getElementById("signalSummaryBadge"),
    toggleFiltersBtn: document.getElementById("toggleFiltersBtn"),
    filtersWrap: document.getElementById("filtersWrap"),
    activeFiltersBar: document.getElementById("activeFiltersBar"),
    groupByLeagueBtn: document.getElementById("groupByLeagueBtn"),
    toggleAllGroupsBtn: document.getElementById("toggleAllGroupsBtn"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    fixturesThead: document.getElementById("fixturesThead"),
    toggleFixturesBtn: document.getElementById("toggleFixturesBtn"),
    fixturesCollapseWrap: document.getElementById("fixturesCollapseWrap"),
    fixtureLeaguePills: document.getElementById("fixtureLeaguePills"),
    dateSlicer: document.getElementById("dateSlicer"),
    timeSlicer: document.getElementById("timeSlicer"),
    signalSlicer: document.getElementById("signalSlicer"),
    sortSlicer: document.getElementById("sortSlicer"),
    hidePassBtn: document.getElementById("hidePassBtn"),
    fixturesBody: document.getElementById("fixturesBody"),
    fixturesCards: document.getElementById("fixturesCards"),
    mobileQuickBar: document.getElementById("mobileQuickBar"),
    trackerCards: document.getElementById("trackerCards"),
    statsPanelHeader: document.getElementById("statsPanelHeader"),
    toggleStatsMobileBtn: document.getElementById("toggleStatsMobileBtn"),
    statsBodyWrap: document.getElementById("statsBodyWrap"),
    ambTeams: document.getElementById("ambTeams"),
    ambMeta: document.getElementById("ambMeta"),
    ambEditStatsBtn: document.getElementById("ambEditStatsBtn"),
    ambGoLiveBtn: document.getElementById("ambGoLiveBtn"),
    mobileBottomNav: document.getElementById("mobileBottomNav"),
  };

  let activeTab = "ft";
  const LEAGUE_FILTER_KEY = "corneredge_active_leagues_v1";
  const LEAGUE_EXCLUDE_KEY = "corneredge_excluded_leagues_v1";
  let activeFixtureLeagues = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LEAGUE_FILTER_KEY) || "null");
      if (Array.isArray(saved) && saved.length > 0) return new Set(saved);
    } catch {}
    return new Set(); // empty = All
  })();
  let excludedFixtureLeagues = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LEAGUE_EXCLUDE_KEY) || "null");
      if (Array.isArray(saved) && saved.length > 0) return new Set(saved);
    } catch {}
    return new Set();
  })();
  let activeDateFilter = "all";
  let activeTimeFilter = "all";
  let activeSignalFilter = "all";
  let activeSortBy = "time";
  let activeSortDir = "asc";
  let groupByLeague = false;
  let hidePass = false;
  let collapsedLeagues = new Set();
  let activeFixtureId = "epl_ars_mun";
  let lastComputed = null;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatOdds(prob) {
    if (prob <= 0.001) return ">100";
    const dec = 1 / prob;
    const fmt = (els.oddsFormat && els.oddsFormat.value) || "hk";
    if (fmt === "hk") return (dec - 1).toFixed(2);
    if (fmt === "malay") {
      if (dec >= 2.0) return (-1 / (dec - 1)).toFixed(2);
      return (dec - 1).toFixed(2);
    }
    return dec.toFixed(2);
  }

  function oddsFormatShortLabel() {
    const fmt = (els.oddsFormat && els.oddsFormat.value) || "hk";
    return fmt === "hk" ? "HK" : fmt === "malay" ? "MY" : "DEC";
  }

  function probPill(prob) {
    const pct = (prob * 100).toFixed(1) + "%";
    let cls = "prob-low";
    if (prob >= 0.58) cls = "prob-high";
    else if (prob >= 0.45) cls = "prob-mid";
    return `<span class="prob-pill ${cls}">${pct}</span>`;
  }

  function readState() {
    return {
      lgHomeAvg: parseFloat(els.lgHomeAvg.value) || 5.5,
      lgAwayAvg: parseFloat(els.lgAwayAvg.value) || 4.5,
      homeName: els.homeName.value.trim() || "Home",
      homeFor: parseFloat(els.homeFor.value) || 0,
      homeAgainst: parseFloat(els.homeAgainst.value) || 0,
      homeMod: parseFloat(els.homeMod.value) || 0,
      awayName: els.awayName.value.trim() || "Away",
      awayFor: parseFloat(els.awayFor.value) || 0,
      awayAgainst: parseFloat(els.awayAgainst.value) || 0,
      awayMod: parseFloat(els.awayMod.value) || 0,
      blendMode: els.blendMode.value,
      distMode: els.distMode.value,
      varMultiplier: parseFloat(els.varMultiplier.value) || 1.2,
      fhShare: Math.min(0.65, Math.max(0.3, (parseFloat(els.fhShare.value) || 46) / 100)),
      matchNote: els.matchNote.value.trim(),
      liveScope: els.liveScope ? els.liveScope.value : "ft",
      liveMinute: els.liveMinute ? Math.min(90, Math.max(0, parseFloat(els.liveMinute.value) || 0)) : 55,
      liveCorners: els.liveCorners ? Math.max(0, Math.round(parseFloat(els.liveCorners.value) || 0)) : 5,
      liveHomeScore: els.liveHomeScore ? Math.max(0, Math.round(parseFloat(els.liveHomeScore.value) || 0)) : 0,
      liveAwayScore: els.liveAwayScore ? Math.max(0, Math.round(parseFloat(els.liveAwayScore.value) || 0)) : 0,
      liveFavMode: els.liveFavMode ? els.liveFavMode.value : "auto",
      liveTempoAdj: els.liveTempoAdj ? parseFloat(els.liveTempoAdj.value) || 0 : 0,
    };
  }

  function renderChart(totalPMF) {
    const maxDisplay = 18;
    const bars = [];
    for (let k = 0; k < maxDisplay; k++) {
      bars.push({ label: String(k), p: totalPMF[k] || 0 });
    }
    const tailP = totalPMF.slice(maxDisplay).reduce((acc, v) => acc + v, 0);
    bars.push({ label: `${maxDisplay}+`, p: tailP });

    const maxP = Math.max(0.05, ...bars.map((b) => b.p));
    const W = 680;
    const H = 165;
    const padL = 12;
    const padR = 12;
    const padT = 22;
    const padB = 26;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const barGap = 4;
    const barW = chartW / bars.length - barGap;

    const evLineVal = els.evMarket && (els.evMarket.value === "ft" || els.evMarket.value === "live") ? parseFloat(els.evLine.value) : NaN;
    const hasLine = Number.isFinite(evLineVal) && evLineVal >= 0 && evLineVal <= maxDisplay;
    const svgBars = bars
      .map((b, i) => {
        const x = padL + i * (barW + barGap);
        const h = (b.p / maxP) * chartH;
        const y = padT + chartH - h;
        const pct = (b.p * 100).toFixed(1);
        const isPeak = b.p === maxP;
        let fill = isPeak ? "#fafafa" : "#52525b";
        if (hasLine) {
          fill = i >= evLineVal ? (isPeak ? "#34d399" : "#10b981") : (isPeak ? "#fb7185" : "#52525b");
        }
        return `
          <g>
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="2" fill="${fill}">
              <title>${b.label} corners: ${pct}%</title>
            </rect>
            ${b.p >= 0.03 ? `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" fill="${isPeak ? "#fafafa" : "#a1a1aa"}" font-size="9" font-weight="${isPeak ? "700" : "500"}">${pct}%</text>` : ""}
            <text x="${(x + barW / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#a1a1aa" font-size="10">${b.label}</text>
          </g>
        `;
      })
      .join("");

    els.distChart.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="165" role="img">
        <line x1="${padL}" y1="${padT + chartH}" x2="${W - padR}" y2="${padT + chartH}" stroke="#27272a" stroke-width="1" />
        ${svgBars}
        ${hasLine ? (() => {
          const lineX = padL + (Math.min(maxDisplay, evLineVal) + 0.5) * (barW + barGap) - barGap / 2;
          return `<line x1="${lineX.toFixed(1)}" y1="${padT - 8}" x2="${lineX.toFixed(1)}" y2="${padT + chartH}" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="4 3" />
                  <text x="${lineX.toFixed(1)}" y="${padT - 11}" text-anchor="middle" fill="#fbbf24" font-size="9" font-weight="700">Line ${evLineVal.toFixed(1)}</text>`;
        })() : ""}
      </svg>
    `;
  }

  function syncLiveBoxVisibility() {
    if (!els.liveControlBox) return;
    const show = activeTab === "live" || (els.evMarket && els.evMarket.value === "live");
    els.liveControlBox.style.display = show ? "" : "none";
  }

  function renderMarketTable(computed) {
    const { state, homePMF, awayPMF, totalPMF, fhTotalPMF, shTotalPMF, liveInfo, liveTotalPMF } = computed;
    syncLiveBoxVisibility();

    if (activeTab === "ft") {
      const lines = [7.5, 8.5, 9.0, 9.5, 10.0, 10.5, 11.5, 12.5];
      const rows = lines
        .map((line) => {
          const { pOver, pPush, pUnder } = M.lineProbabilities(totalPMF, line);
          const adjOver = pOver / (1 - pPush || 1);
          const adjUnder = pUnder / (1 - pPush || 1);
          return `
            <tr class="clickable-market-row" data-market="ft" data-line="${line.toFixed(1)}" data-side="${pOver >= pUnder ? "over" : "under"}" title="Click to load FT ${line.toFixed(1)} into Bet Value Check">
              <td><strong>${line.toFixed(1)}</strong></td>
              <td>${probPill(pOver)}</td>
              <td>${formatOdds(adjOver)}</td>
              <td>${pPush > 0.001 ? (pPush * 100).toFixed(1) + "%" : "-"}</td>
              <td>${probPill(pUnder)}</td>
              <td>${formatOdds(adjUnder)}</td>
            </tr>
          `;
        })
        .join("");

      els.tabContent.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Line (FT)</th>
              <th>Over Prob</th>
              <th>Fair Odds Over</th>
              <th>Push</th>
              <th>Under Prob</th>
              <th>Fair Odds Under</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    } else if (activeTab === "fh") {
      const lines = [3.5, 4.0, 4.5, 5.0, 5.5, 6.5];
      const rows = lines
        .map((line) => {
          const { pOver, pPush, pUnder } = M.lineProbabilities(fhTotalPMF, line);
          const adjOver = pOver / (1 - pPush || 1);
          const adjUnder = pUnder / (1 - pPush || 1);
          return `
            <tr class="clickable-market-row" data-market="fh" data-line="${line.toFixed(1)}" data-side="${pOver >= pUnder ? "over" : "under"}" title="Click to load 1H ${line.toFixed(1)} into Bet Value Check">
              <td><strong>${line.toFixed(1)}</strong></td>
              <td>${probPill(pOver)}</td>
              <td>${formatOdds(adjOver)}</td>
              <td>${pPush > 0.001 ? (pPush * 100).toFixed(1) + "%" : "-"}</td>
              <td>${probPill(pUnder)}</td>
              <td>${formatOdds(adjUnder)}</td>
            </tr>
          `;
        })
        .join("");

      els.tabContent.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Line (1H)</th>
              <th>Over Prob</th>
              <th>Fair Odds Over</th>
              <th>Push</th>
              <th>Under Prob</th>
              <th>Fair Odds Under</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    } else if (activeTab === "sh") {
      const shPct = Math.round((1 - state.fhShare) * 100);
      const shExp = (computed.expected.totalLambda * (1 - state.fhShare)).toFixed(2);
      const lines = [3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.5];
      const rows = lines
        .map((line) => {
          const { pOver, pPush, pUnder } = M.lineProbabilities(shTotalPMF, line);
          const adjOver = pOver / (1 - pPush || 1);
          const adjUnder = pUnder / (1 - pPush || 1);
          return `
            <tr class="clickable-market-row" data-market="sh" data-line="${line.toFixed(1)}" data-side="${pOver >= pUnder ? "over" : "under"}" title="Click to load 2H ${line.toFixed(1)} into Bet Value Check">
              <td><strong>${line.toFixed(1)}</strong></td>
              <td>${probPill(pOver)}</td>
              <td>${formatOdds(adjOver)}</td>
              <td>${pPush > 0.001 ? (pPush * 100).toFixed(1) + "%" : "-"}</td>
              <td>${probPill(pUnder)}</td>
              <td>${formatOdds(adjUnder)}</td>
            </tr>
          `;
        })
        .join("");

      els.tabContent.innerHTML = `
        <div class="hint" style="margin-bottom:6px;">2nd Half Share: <strong>${shPct}%</strong> · Expected 2H Corners: <strong>${shExp}</strong></div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Line (2H)</th>
              <th>Over Prob</th>
              <th>Fair Odds Over</th>
              <th>Push</th>
              <th>Under Prob</th>
              <th>Fair Odds Under</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    } else if (activeTab === "live") {
      const c = liveInfo.currentCorners;
      const center = Math.max(c + 0.5, Math.round(liveInfo.projFinalTotal) + 0.5);
      const candidateOffsets = [-2.5, -1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5, 2.5];
      const seen = new Set();
      const lines = [];
      candidateOffsets.forEach((off) => {
        const L = Math.max(c + 0.5, Number((Math.floor(center) + off).toFixed(1)));
        if (L > c && !seen.has(L)) {
          seen.add(L);
          lines.push(L);
        }
      });
      lines.sort((a, b) => a - b);

      const scopeTag = liveInfo.scope === "fh" ? "1H Live" : "FT Live";
      const rows = lines
        .map((line) => {
          const { pOver, pPush, pUnder } = M.lineProbabilities(liveTotalPMF, line);
          const adjOver = pOver / (1 - pPush || 1);
          const adjUnder = pUnder / (1 - pPush || 1);
          const needOver = Math.floor(line - c) + 1;
          return `
            <tr class="clickable-market-row" data-market="live" data-line="${line.toFixed(1)}" data-side="${pOver >= pUnder ? "over" : "under"}" title="Click to load Live ${line.toFixed(1)} into Bet Value Check">
              <td><strong>${line.toFixed(1)}</strong> <span class="hint">(need +${needOver})</span></td>
              <td>${probPill(pOver)}</td>
              <td>${formatOdds(adjOver)}</td>
              <td>${pPush > 0.001 ? (pPush * 100).toFixed(1) + "%" : "-"}</td>
              <td>${probPill(pUnder)}</td>
              <td>${formatOdds(adjUnder)}</td>
            </tr>
          `;
        })
        .join("");

      els.tabContent.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Line (${scopeTag})</th>
              <th>Over Prob</th>
              <th>Fair Odds Over</th>
              <th>Push</th>
              <th>Under Prob</th>
              <th>Fair Odds Under</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    } else if (activeTab === "team") {
      const lines = [2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5];
      const rows = lines
        .map((line) => {
          const h = M.lineProbabilities(homePMF, line);
          const a = M.lineProbabilities(awayPMF, line);
          return `
            <tr class="clickable-market-row" data-market="home" data-line="${line.toFixed(1)}" data-side="over" title="Click to load Home Over ${line.toFixed(1)} into Bet Value Check">
              <td><strong>Over ${line.toFixed(1)}</strong></td>
              <td>${probPill(h.pOver)}</td>
              <td>${formatOdds(h.pOver)}</td>
              <td>${probPill(a.pOver)}</td>
              <td>${formatOdds(a.pOver)}</td>
            </tr>
          `;
        })
        .join("");

      els.tabContent.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Team Line</th>
              <th>${escapeHtml(state.homeName)} (Over)</th>
              <th>Fair Odds</th>
              <th>${escapeHtml(state.awayName)} (Over)</th>
              <th>Fair Odds</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    } else if (activeTab === "hdp") {
      const hdps = [-4.5, -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5];
      const rows = hdps
        .map((hdp) => {
          const { pHomeCover, pPush, pAwayCover } = M.handicapProbabilities(homePMF, awayPMF, hdp);
          const label = hdp > 0 ? `+${hdp.toFixed(1)}` : hdp.toFixed(1);
          const awayLabel = -hdp > 0 ? `+${(-hdp).toFixed(1)}` : (-hdp).toFixed(1);
          return `
            <tr>
              <td><strong>${escapeHtml(state.homeName)} (${label})</strong></td>
              <td>${probPill(pHomeCover)}</td>
              <td>${formatOdds(pHomeCover / (1 - pPush || 1))}</td>
              <td><strong>${escapeHtml(state.awayName)} (${awayLabel})</strong></td>
              <td>${probPill(pAwayCover)}</td>
              <td>${formatOdds(pAwayCover / (1 - pPush || 1))}</td>
            </tr>
          `;
        })
        .join("");

      els.tabContent.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Home Handicap</th>
              <th>Cover Prob</th>
              <th>Fair Odds</th>
              <th>Away Handicap</th>
              <th>Cover Prob</th>
              <th>Fair Odds</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    }
  }

  function updateEV() {
    if (!lastComputed) return;

    const market = els.evMarket.value;
    const side = els.evSide.value;
    const line = parseFloat(els.evLine.value);
    const format = els.oddsFormat.value;
    const rawOdds = parseFloat(els.evOdds.value);
    const bankroll = parseFloat(els.bankroll.value) || 0;

    syncLiveBoxVisibility();
    let pmf = lastComputed.totalPMF;
    if (market === "fh") pmf = lastComputed.fhTotalPMF;
    else if (market === "sh") pmf = lastComputed.shTotalPMF;
    else if (market === "live") pmf = lastComputed.liveTotalPMF;
    else if (market === "home") pmf = lastComputed.homePMF;
    else if (market === "away") pmf = lastComputed.awayPMF;

    if (!Number.isFinite(line) || line < 0) return;

    const probs = M.lineProbabilities(pmf, line);
    const pWin = side === "over" ? probs.pOver : probs.pUnder;
    const pPush = probs.pPush;

    const decOdds = M.toDecimalOdds(rawOdds, format);
    if (!decOdds) {
      els.evModelProb.textContent = (pWin * 100).toFixed(1) + "%";
      els.evModelSub.textContent = `Fair price: ${formatOdds(pWin)}`;
      els.evImpliedProb.textContent = "Invalid";
      els.evImpliedSub.textContent = "Check odds format";
      els.evValue.textContent = "-";
      els.evValueSub.textContent = "-";
      els.evStake.textContent = "-";
      els.evStakeSub.textContent = "-";
      els.evVerdict.className = "ev-verdict verdict-neg";
      els.evVerdict.textContent = "Please enter valid odds for the selected format.";
      return null;
    }

    const res = M.evaluateBet(pWin, pPush, decOdds, bankroll);
    const modelPct = (res.effectiveModelProb * 100).toFixed(1);
    const impliedPct = (res.impliedProb * 100).toFixed(1);
    const evSign = res.evPercent >= 0 ? "+" : "";
    const edgeSign = res.edgePercent >= 0 ? "+" : "";

    els.evModelProb.textContent = `${modelPct}%`;
    els.evModelSub.textContent = `Fair price: ${formatOdds(res.effectiveModelProb)}`;
    els.evImpliedProb.textContent = `${impliedPct}%`;
    els.evImpliedSub.textContent = `Decimal: ${res.decimalOdds.toFixed(2)}`;
    els.evValue.textContent = `${evSign}${res.evPercent.toFixed(1)}%`;
    els.evValueSub.textContent = `${edgeSign}${res.edgePercent.toFixed(1)}% win edge`;

    if (res.evPercent > 2) {
      const stakeText = res.recommendedStake.toLocaleString("en-US", { maximumFractionDigits: 0 });
      els.evStake.textContent = stakeText;
      els.evStakeSub.textContent = `${res.quarterKellyPercent.toFixed(2)}% of budget`;
      els.evVerdict.className = "ev-verdict verdict-pos";
      els.evVerdict.textContent = `GOOD VALUE — Win chance (${modelPct}%) beats the odds (${impliedPct}%). Suggested bet: ${stakeText} from ${bankroll.toLocaleString("en-US")} budget.`;
    } else if (res.evPercent >= -2) {
      els.evStake.textContent = "0";
      els.evStakeSub.textContent = "Pass / Wait";
      els.evVerdict.className = "ev-verdict verdict-neutral";
      els.evVerdict.textContent = `FAIR PRICE — Win chance (${modelPct}%) matches the odds (${impliedPct}%). Better to wait for a higher price or line.`;
    } else {
      els.evStake.textContent = "0";
      els.evStakeSub.textContent = "Skip this price";
      els.evVerdict.className = "ev-verdict verdict-neg";
      els.evVerdict.textContent = `NOT WORTH IT — Win chance (${modelPct}%) is lower than needed (${impliedPct}%). Recommended to skip.`;
    }

    return { market, side, line, decOdds, res };
  }

  function recalculate() {
    const state = readState();
    els.homeModLabel.textContent = `${state.homeMod >= 0 ? "+" : ""}${state.homeMod}%`;
    els.awayModLabel.textContent = `${state.awayMod >= 0 ? "+" : ""}${state.awayMod}%`;
    els.dispField.style.opacity = state.distMode === "negbin" ? "1" : "0.45";
    els.varMultiplier.disabled = state.distMode !== "negbin";

    const expected = M.estimateExpectedCorners(state);
    const homePMF = M.getPMF(expected.homeLambda, state.distMode, state.varMultiplier);
    const awayPMF = M.getPMF(expected.awayLambda, state.distMode, state.varMultiplier);
    const totalPMF = M.convolvePMF(homePMF, awayPMF);

    const fhHomePMF = M.getPMF(expected.homeLambda * state.fhShare, state.distMode, state.varMultiplier);
    const fhAwayPMF = M.getPMF(expected.awayLambda * state.fhShare, state.distMode, state.varMultiplier);
    const fhTotalPMF = M.convolvePMF(fhHomePMF, fhAwayPMF);

    const shShare = 1 - state.fhShare;
    const shHomePMF = M.getPMF(expected.homeLambda * shShare, state.distMode, state.varMultiplier);
    const shAwayPMF = M.getPMF(expected.awayLambda * shShare, state.distMode, state.varMultiplier);
    const shTotalPMF = M.convolvePMF(shHomePMF, shAwayPMF);

    const liveInfo = M.estimateInPlayCorners({
      homeLambda: expected.homeLambda,
      awayLambda: expected.awayLambda,
      fhShare: state.fhShare,
      scope: state.liveScope,
      minute: state.liveMinute,
      currentCorners: state.liveCorners,
      homeScore: state.liveHomeScore,
      awayScore: state.liveAwayScore,
      favMode: state.liveFavMode,
      tempoAdj: state.liveTempoAdj,
    });
    const liveRemHomePMF = M.getPMF(liveInfo.remHomeLambda, state.distMode, state.varMultiplier);
    const liveRemAwayPMF = M.getPMF(liveInfo.remAwayLambda, state.distMode, state.varMultiplier);
    const liveRemTotalPMF = M.convolvePMF(liveRemHomePMF, liveRemAwayPMF);
    const liveTotalPMF = M.shiftPMF(liveRemTotalPMF, liveInfo.currentCorners);

    if (els.liveTempoLabel) {
      els.liveTempoLabel.textContent = `${state.liveTempoAdj >= 0 ? "+" : ""}${state.liveTempoAdj}%`;
    }
    if (els.liveRemVal) {
      els.liveRemVal.textContent = `+${liveInfo.remTotalLambda.toFixed(2)}`;
    }
    if (els.liveProjVal) {
      els.liveProjVal.textContent = liveInfo.projFinalTotal.toFixed(2);
    }
    if (els.liveStateBadge) {
      els.liveStateBadge.textContent = liveInfo.stateLabel;
      els.liveStateBadge.className =
        "live-state-badge" +
        (liveInfo.stateTone === "pos" ? " live-state-pos" : liveInfo.stateTone === "neg" ? " live-state-neg" : "");
    }

    const range = M.centralRange(totalPMF);

    els.kpiHomeLabel.textContent = `${state.homeName} Exp.`;
    els.kpiHomeVal.textContent = expected.homeLambda.toFixed(2);
    els.kpiAwayLabel.textContent = `${state.awayName} Exp.`;
    els.kpiAwayVal.textContent = expected.awayLambda.toFixed(2);
    els.kpiTotalVal.textContent = expected.totalLambda.toFixed(2);
    els.kpiModeRange.textContent = `50% IQR: ${range.q25} – ${range.q75} corners`;

    const distLabel = state.distMode === "negbin" ? "Negative Binomial" : "Poisson";
    const blendLabel =
      state.blendMode === "multiplicative" ? "Multiplicative" : state.blendMode === "simple" ? "Simple Avg" : "Balanced 50/50";
    els.modelBadge.textContent = `${distLabel} • ${blendLabel}`;

    if (els.ambTeams) {
      els.ambTeams.textContent = `${state.homeName} vs ${state.awayName}`;
    }
    if (els.ambMeta) {
      const firstNote = state.matchNote ? state.matchNote.split("|")[0].trim() : "";
      const presetText = els.leaguePreset && els.leaguePreset.selectedOptions[0]
        ? els.leaguePreset.selectedOptions[0].textContent.replace(/\s*\(Avg.*\)/, "").trim()
        : "";
      els.ambMeta.textContent = firstNote || `${presetText} · Total λ ${expected.totalLambda.toFixed(2)}`;
    }

    lastComputed = { state, expected, homePMF, awayPMF, totalPMF, fhTotalPMF, shTotalPMF, liveInfo, liveTotalPMF };
    renderChart(activeTab === "live" || (els.evMarket && els.evMarket.value === "live") ? liveTotalPMF : totalPMF);
    renderMarketTable(lastComputed);
    updateEV();
  }

  // --- Top-5 Leagues & UCL Database + Fixtures Explorer ---
  function findTeamRecord(leagueId, teamName) {
    const lg = D.LEAGUES[leagueId];
    if (lg) {
      const hit = lg.teams.find((t) => t.name === teamName);
      if (hit) return { league: lg, team: hit };
    }
    for (const key of Object.keys(D.LEAGUES)) {
      const hit = D.LEAGUES[key].teams.find((t) => t.name === teamName);
      if (hit) return { league: D.LEAGUES[key], team: hit };
    }
    return null;
  }

  function populateTeamDropdowns() {
    const buildOptions = () => {
      let html = `<option value="">-- Custom / Pick from Database --</option>`;
      Object.values(D.LEAGUES).forEach((lg) => {
        const sorted = [...lg.teams].sort((a, b) => a.name.localeCompare(b.name));
        html += `<optgroup label="${lg.flag ? lg.flag + " " : ""}${escapeHtml(lg.name)}">`;
        sorted.forEach((t) => {
          const val = `${lg.id}::${t.name}`;
          html += `<option value="${escapeHtml(val)}">${escapeHtml(t.name)} (${t.forAvg.toFixed(2)} / ${t.againstAvg.toFixed(2)})</option>`;
        });
        html += `</optgroup>`;
      });
      return html;
    };

    const markup = buildOptions();
    els.homeTeamSelect.innerHTML = markup;
    els.awayTeamSelect.innerHTML = markup;
  }

  function syncTeamDropdownSelection(homeLeagueId, homeName, awayLeagueId, awayName) {
    const hVal = homeLeagueId && homeName ? `${homeLeagueId}::${homeName}` : "";
    const aVal = awayLeagueId && awayName ? `${awayLeagueId}::${awayName}` : "";
    els.homeTeamSelect.value = els.homeTeamSelect.querySelector(`option[value="${CSS.escape(hVal)}"]`) ? hVal : "";
    els.awayTeamSelect.value = els.awayTeamSelect.querySelector(`option[value="${CSS.escape(aVal)}"]`) ? aVal : "";
  }

  function applyTeamToSide(side, value) {
    if (!value) return;
    const [leagueId, ...rest] = value.split("::");
    const teamName = rest.join("::");
    const found = findTeamRecord(leagueId, teamName);
    if (!found) return;

    const { league, team } = found;
    const useFor =
      side === "home" && team.homeFor !== undefined
        ? team.homeFor
        : side === "away" && team.awayFor !== undefined
        ? team.awayFor
        : team.forAvg;
    const useAgn =
      side === "home" && team.homeAgainst !== undefined
        ? team.homeAgainst
        : side === "away" && team.awayAgainst !== undefined
        ? team.awayAgainst
        : team.againstAvg;

    if (side === "home") {
      els.homeName.value = team.name;
      els.homeFor.value = useFor.toFixed(2);
      els.homeAgainst.value = useAgn.toFixed(2);
      els.homeMod.value = 0;
    } else {
      els.awayName.value = team.name;
      els.awayFor.value = useFor.toFixed(2);
      els.awayAgainst.value = useAgn.toFixed(2);
      els.awayMod.value = 0;
    }

    if (els.leaguePreset.value !== league.id && side === "home") {
      els.leaguePreset.value = league.id;
      els.lgHomeAvg.value = league.lgHomeAvg;
      els.lgAwayAvg.value = league.lgAwayAvg;
    }

    activeFixtureId = "";
    recalculate();
    renderFixtures();
  }

  // Strict 9.5 Breaking Point signal evaluation
  function evaluateFixtureSignal(totPMF) {
    const p95 = M.lineProbabilities(totPMF, 9.5);
    const side = p95.pOver >= p95.pUnder ? "over" : "under";
    const prob = Math.max(p95.pOver, p95.pUnder);
    const isPick = prob >= 0.58;

    return {
      isPick,
      isStrong: prob >= 0.62,
      isHot70: prob >= 0.70,
      side,
      line: 9.5,
      prob,
      minOdds: isPick ? 1 / prob : null,
      p95Over: p95.pOver,
      p95Under: p95.pUnder,
    };
  }

  function computeFixtureRow(fx, state) {
    const lg = D.LEAGUES[fx.league];
    const hRec = findTeamRecord(fx.league, fx.home);
    const aRec = findTeamRecord(fx.league, fx.away);
    if (!lg || !hRec || !aRec) return null;

    const hTeam = hRec.team;
    const aTeam = aRec.team;
    const est = M.estimateExpectedCorners({
      lgHomeAvg: lg.lgHomeAvg,
      lgAwayAvg: lg.lgAwayAvg,
      homeFor: hTeam.homeFor !== undefined ? hTeam.homeFor : hTeam.forAvg,
      homeAgainst: hTeam.homeAgainst !== undefined ? hTeam.homeAgainst : hTeam.againstAvg,
      awayFor: aTeam.awayFor !== undefined ? aTeam.awayFor : aTeam.forAvg,
      awayAgainst: aTeam.awayAgainst !== undefined ? aTeam.awayAgainst : aTeam.againstAvg,
      homeMod: 0,
      awayMod: 0,
      blendMode: state.blendMode,
    });
    const hPMF = M.getPMF(est.homeLambda, state.distMode, state.varMultiplier);
    const aPMF = M.getPMF(est.awayLambda, state.distMode, state.varMultiplier);
    const totPMF = M.convolvePMF(hPMF, aPMF);
    const signal = evaluateFixtureSignal(totPMF);

    return {
      fx,
      lg,
      homeLambda: est.homeLambda,
      awayLambda: est.awayLambda,
      totalLambda: est.totalLambda,
      signal,
      homeEstimated: Boolean(hTeam.statsEstimated || hTeam.againstEstimated),
      awayEstimated: Boolean(aTeam.statsEstimated || aTeam.againstEstimated),
    };
  }

  function renderSignalBadge(signal) {
    if (!signal || !signal.isPick) {
      return `<span class="pick-pass">Pass</span>`;
    }
    const dir = signal.side === "over" ? "OVER" : "UNDER";
    const pct = (signal.prob * 100).toFixed(1) + "%";
    const minOdds = formatOdds(signal.prob);
    let cls = "pick-over-lean";
    if (signal.side === "over") {
      cls = signal.isStrong ? "pick-over-strong" : "pick-over-lean";
    } else {
      cls = signal.isStrong ? "pick-under-strong" : "pick-under-lean";
    }
    const hotCls = signal.isHot70 ? " pick-hot70" : "";
    const hotDot = signal.isHot70 ? `<span class="hot70-dot" title="High confidence ≥70%"></span>` : "";
    return `
      <span class="pick-badge ${cls}${hotCls}">
        <span>${dir} 9.5 · ${pct}${hotDot}</span>
        <span class="pick-odds">(&ge;${minOdds})</span>
      </span>
    `;
  }

  function loadFixture(fixtureId, syncPick = false) {
    const fx = D.UPCOMING_FIXTURES.find((f) => f.id === fixtureId) || D.UPCOMING_FIXTURES[0];
    if (!fx) {
      recalculate();
      renderFixtures();
      return;
    }
    activeFixtureId = fx.id;

    const lg = D.LEAGUES[fx.league];
    const hRec = findTeamRecord(fx.league, fx.home);
    const aRec = findTeamRecord(fx.league, fx.away);
    if (!lg || !hRec || !aRec) return;

    const hTeam = hRec.team;
    const aTeam = aRec.team;
    const hFor = hTeam.homeFor !== undefined ? hTeam.homeFor : hTeam.forAvg;
    const hAgn = hTeam.homeAgainst !== undefined ? hTeam.homeAgainst : hTeam.againstAvg;
    const aFor = aTeam.awayFor !== undefined ? aTeam.awayFor : aTeam.forAvg;
    const aAgn = aTeam.awayAgainst !== undefined ? aTeam.awayAgainst : aTeam.againstAvg;

    els.leaguePreset.value = lg.id;
    els.lgHomeAvg.value = lg.lgHomeAvg;
    els.lgAwayAvg.value = lg.lgAwayAvg;
    els.homeName.value = hTeam.name;
    els.homeFor.value = hFor.toFixed(2);
    els.homeAgainst.value = hAgn.toFixed(2);
    els.homeMod.value = 0;

    els.awayName.value = aTeam.name;
    els.awayFor.value = aFor.toFixed(2);
    els.awayAgainst.value = aAgn.toFixed(2);
    els.awayMod.value = 0;

    const notes = [`${lg.name} • ${fx.thaiDate} ${fx.thaiTime} ICT`];
    if (hTeam.statsEstimated || aTeam.statsEstimated) {
      notes.push("Note: Competition avg used where team splits unavailable");
    } else if (hTeam.againstEstimated || aTeam.againstEstimated) {
      notes.push("Note: Competition avg used for missing conceded splits");
    } else {
      notes.push("2026–27 season averages");
    }
    els.matchNote.value = notes.join(" | ");

    if (syncPick) {
      const row = computeFixtureRow(fx, readState());
      if (row && row.signal) {
        els.evMarket.value = "ft";
        els.evSide.value = row.signal.side;
        els.evLine.value = "9.5";
      }
    }

    syncTeamDropdownSelection(hRec.league.id, hTeam.name, aRec.league.id, aTeam.name);
    recalculate();
    renderFixtures();
  }

  function syncSlicerActivePill(container, dataAttr, val) {
    if (!container) return;
    container.querySelectorAll(".pill-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset[dataAttr] === val);
    });
  }

  function syncMobileQuickBar() {
    if (!els.mobileQuickBar) return;
    const isDefaultAll =
      activeDateFilter === "all" &&
      activeTimeFilter === "all" &&
      activeSignalFilter === "all" &&
      !hidePass;
    els.mobileQuickBar.querySelectorAll(".pill-btn").forEach((btn) => {
      const qf = btn.dataset.qfilter;
      let active = false;
      if (qf === "all") active = isDefaultAll;
      else if (qf === "today") active = activeDateFilter === "today";
      else if (qf === "live") active = activeTimeFilter === "live";
      else if (qf === "incoming") active = activeTimeFilter === "incoming";
      else if (qf === "hot70") active = activeSignalFilter === "hot70";
      else if (qf === "picks") active = activeSignalFilter === "picks";
      else if (qf === "hidepass") active = hidePass;
      btn.classList.toggle("active", active);
    });
  }

  function renderFixtures() {
    if (!els.fixturesBody) return;
    const q = (els.fixtureSearch.value || "").trim().toLowerCase();
    const state = readState();
    const nowMsAll = Date.now();
    const hasUnfinished = D.UPCOMING_FIXTURES.some((f) => {
      const kMs = f.kickoffISO ? new Date(f.kickoffISO).getTime() : NaN;
      return Number.isFinite(kMs) && kMs + 120 * 60 * 1000 >= nowMsAll;
    });

    let rows = D.UPCOMING_FIXTURES.filter((fx) => {
      if (hasUnfinished && fx.kickoffISO) {
        const kMs = new Date(fx.kickoffISO).getTime();
        if (Number.isFinite(kMs) && nowMsAll > kMs + 120 * 60 * 1000) return false;
      }
      if (excludedFixtureLeagues.has(fx.league)) return false;
      if (activeFixtureLeagues.size > 0 && !activeFixtureLeagues.has(fx.league)) return false;
      if (activeDateFilter !== "all") {
        if (activeDateFilter === "today") {
          const nowBkk = new Date(Date.now() + 7 * 3600 * 1000);
          const todayStr = nowBkk.toISOString().slice(0, 10);
          if (fx.dateGroup !== todayStr) return false;
        } else if (fx.dateGroup !== activeDateFilter) {
          return false;
        }
      }
      if (activeTimeFilter !== "all") {
        const nowMs = Date.now();
        const kickoffMs = fx.kickoffISO ? new Date(fx.kickoffISO).getTime() : NaN;
        if (activeTimeFilter === "live") {
          if (!Number.isFinite(kickoffMs)) return false;
          const liveEndMs = kickoffMs + 115 * 60 * 1000; // ~115 mins (90' + HT + added time)
          if (!(nowMs >= kickoffMs && nowMs <= liveEndMs)) return false;
        } else if (activeTimeFilter === "incoming") {
          if (!Number.isFinite(kickoffMs) || kickoffMs <= nowMs) return false;
        } else {
          const hour = parseInt(String(fx.thaiTime || "0").split(":")[0], 10);
          const isLate = hour >= 0 && hour < 6;
          if (activeTimeFilter === "late" && !isLate) return false;
          if (activeTimeFilter === "prime" && isLate) return false;
        }
      }
      if (q && !fx.home.toLowerCase().includes(q) && !fx.away.toLowerCase().includes(q)) return false;
      return true;
    })
      .map((fx) => computeFixtureRow(fx, state))
      .filter(Boolean);

    if (hidePass) {
      rows = rows.filter((r) => r.signal && r.signal.isPick);
    }
    if (activeSignalFilter === "picks") {
      rows = rows.filter((r) => r.signal.isPick);
    } else if (activeSignalFilter === "strong") {
      rows = rows.filter((r) => r.signal.isStrong);
    } else if (activeSignalFilter === "hot70") {
      rows = rows.filter((r) => r.signal.isHot70);
    } else if (activeSignalFilter === "over") {
      rows = rows.filter((r) => r.signal.isPick && r.signal.side === "over");
    } else if (activeSignalFilter === "under") {
      rows = rows.filter((r) => r.signal.isPick && r.signal.side === "under");
    }

    const dirSign = activeSortDir === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      if (activeSortBy === "time") {
        return dirSign * String(a.fx.kickoffISO || "").localeCompare(String(b.fx.kickoffISO || ""));
      }
      if (activeSortBy === "tod") {
        const cmp = String(a.fx.thaiTime || "").localeCompare(String(b.fx.thaiTime || ""));
        return cmp !== 0 ? dirSign * cmp : String(a.fx.kickoffISO || "").localeCompare(String(b.fx.kickoffISO || ""));
      }
      if (activeSortBy === "league") {
        const cmp = a.lg.name.localeCompare(b.lg.name);
        return cmp !== 0 ? dirSign * cmp : String(a.fx.kickoffISO || "").localeCompare(String(b.fx.kickoffISO || ""));
      }
      if (activeSortBy === "prob") {
        return dirSign * (a.signal.prob - b.signal.prob);
      }
      if (activeSortBy === "home") {
        return dirSign * String(a.fx.home || "").localeCompare(String(b.fx.home || ""));
      }
      if (activeSortBy === "away") {
        return dirSign * String(a.fx.away || "").localeCompare(String(b.fx.away || ""));
      }
      if (activeSortBy === "over95") {
        return dirSign * (a.signal.p95Over - b.signal.p95Over);
      }
      if (activeSortBy === "lam") {
        return dirSign * (a.totalLambda - b.totalLambda);
      }
      return 0;
    });

    if (els.matchCountBadge) {
      els.matchCountBadge.innerHTML = `Showing <strong>${rows.length}</strong> matches`;
    }
    if (els.signalSummaryBadge) {
      const overCount = rows.filter((r) => r.signal && r.signal.isPick && r.signal.side === "over").length;
      const underCount = rows.filter((r) => r.signal && r.signal.isPick && r.signal.side === "under").length;
      const fmtTag = oddsFormatShortLabel();
      els.signalSummaryBadge.innerHTML = `<span class="sig-over">O: ${overCount}</span> · <span class="sig-under">U: ${underCount}</span> <span class="odds-format-tag">(${fmtTag})</span>`;
    }
    if (els.activeFiltersBar && els.toggleFiltersBtn) {
      const chips = [];
      let filterCount = 0;
      if (activeFixtureLeagues.size > 0) {
        filterCount += activeFixtureLeagues.size;
        chips.push(`<span class="af-chip af-chip-green">Show: ${activeFixtureLeagues.size} league${activeFixtureLeagues.size > 1 ? "s" : ""}</span>`);
      }
      if (excludedFixtureLeagues.size > 0) {
        filterCount += excludedFixtureLeagues.size;
        chips.push(`<span class="af-chip af-chip-red">Hide: ${excludedFixtureLeagues.size} league${excludedFixtureLeagues.size > 1 ? "s" : ""}</span>`);
      }
      if (activeDateFilter !== "all") {
        filterCount++;
        chips.push(`<span class="af-chip">Date: ${escapeHtml(activeDateFilter)}</span>`);
      }
      if (activeTimeFilter !== "all") {
        filterCount++;
        chips.push(`<span class="af-chip">Time: ${escapeHtml(activeTimeFilter)}</span>`);
      }
      if (activeSignalFilter !== "all") {
        filterCount++;
        chips.push(`<span class="af-chip">Signal: ${escapeHtml(activeSignalFilter)}</span>`);
      }
      els.toggleFiltersBtn.textContent = filterCount > 0 ? `Filters (${filterCount})` : "Filters";
      if (chips.length > 0) {
        els.activeFiltersBar.style.display = "";
        els.activeFiltersBar.innerHTML = `<span>Active:</span>` + chips.join("");
      } else {
        els.activeFiltersBar.style.display = "none";
      }
    }
    syncMobileQuickBar();

    if (rows.length === 0) {
      els.fixturesBody.innerHTML = `<tr><td colspan="7" style="color:var(--muted); padding:16px;">No matching fixtures found</td></tr>`;
      if (els.fixturesCards) {
        els.fixturesCards.innerHTML = `<div style="color:var(--muted); padding:14px; text-align:center; font-size:0.8rem;">No matching fixtures found</div>`;
      }
      return;
    }

    const nowRenderMs = Date.now();
    const isMatchLiveNow = (fx) => {
      if (!fx.kickoffISO) return false;
      const kMs = new Date(fx.kickoffISO).getTime();
      return Number.isFinite(kMs) && nowRenderMs >= kMs && nowRenderMs <= kMs + 115 * 60 * 1000;
    };

    const renderMatchRow = ({ fx, lg, homeLambda, awayLambda, totalLambda, signal, homeEstimated, awayEstimated }) => {
      const isActive = fx.id === activeFixtureId ? "fixture-active" : "";
      const isHot70Cls = signal && signal.isHot70 ? " fx-hot70" : "";
      const hMark = homeEstimated ? ` <span title="Using competition average for missing stats" style="color:var(--muted);">*</span>` : "";
      const aMark = awayEstimated ? ` <span title="Using competition average for missing stats" style="color:var(--muted);">*</span>` : "";
      const diff = (homeLambda || 0) - (awayLambda || 0);
      const isHomeFav = diff >= 1.5;
      const isAwayFav = diff <= -1.5;
      const hTag = isHomeFav ? `<span class="fav-tag" title="Corner favorite (+${diff.toFixed(2)} exp corners)">FAV</span>` : "";
      const aTag = isAwayFav ? `<span class="fav-tag" title="Corner favorite (+${(-diff).toFixed(2)} exp corners)">FAV</span>` : "";
      const livePill = isMatchLiveNow(fx) ? `<span class="fx-live-pill">● LIVE</span>` : "";
      return `
        <tr class="${isActive}${isHot70Cls}">
          <td>${escapeHtml(fx.thaiDate)} <strong>${escapeHtml(fx.thaiTime)}</strong><span class="fx-lg-mini" title="${escapeHtml(lg ? lg.name : fx.league)}">${lg && lg.flag ? lg.flag : escapeHtml((fx.league || "").toUpperCase().slice(0, 3))}</span>${livePill}</td>
          <td><strong class="${isHomeFav ? "team-fav" : ""}">${escapeHtml(fx.home)}</strong>${hMark}${hTag}</td>
          <td><strong class="${isAwayFav ? "team-fav" : ""}">${escapeHtml(fx.away)}</strong>${aMark}${aTag}</td>
          <td><strong>${totalLambda.toFixed(2)}</strong></td>
          <td>${probPill(signal.p95Over)}</td>
          <td>${renderSignalBadge(signal)}</td>
          <td><button class="btn btn-primary btn-xs load-fx-btn" data-id="${escapeHtml(fx.id)}" type="button">Analyze</button></td>
        </tr>
      `;
    };

    const renderMatchCard = ({ fx, lg, homeLambda, awayLambda, totalLambda, signal, homeEstimated, awayEstimated }) => {
      const isActive = fx.id === activeFixtureId ? " fixture-active" : "";
      const isHot70Cls = signal && signal.isHot70 ? " fx-hot70" : "";
      const hMark = homeEstimated ? ` <span style="color:var(--muted);">*</span>` : "";
      const aMark = awayEstimated ? ` <span style="color:var(--muted);">*</span>` : "";
      const diff = (homeLambda || 0) - (awayLambda || 0);
      const isHomeFav = diff >= 1.5;
      const isAwayFav = diff <= -1.5;
      const hTag = isHomeFav ? `<span class="fav-tag">FAV</span>` : "";
      const aTag = isAwayFav ? `<span class="fav-tag">FAV</span>` : "";
      const lgIcon = lg && lg.flag ? lg.flag : escapeHtml((fx.league || "").toUpperCase().slice(0, 3));
      const livePill = isMatchLiveNow(fx) ? `<span class="fx-live-pill">● LIVE</span>` : "";
      const over95Pct = (signal.p95Over * 100).toFixed(0) + "%";
      return `
        <div class="fx-card${isActive}${isHot70Cls}" data-id="${escapeHtml(fx.id)}">
          <div class="fx-card-top">
            <span class="fx-card-time">
              <span>${lgIcon}</span>
              <span>${escapeHtml(fx.thaiDate)}</span>
              <strong>${escapeHtml(fx.thaiTime)}</strong>
              ${livePill}
            </span>
            <span>${renderSignalBadge(signal)}</span>
          </div>
          <div class="fx-card-main">
            <div class="fx-card-teams">
              <div class="fx-team-line ${isHomeFav ? "team-fav" : ""}">${escapeHtml(fx.home)}${hMark}${hTag}</div>
              <div class="fx-team-line ${isAwayFav ? "team-fav" : ""}"><span class="fx-team-vs">vs</span>${escapeHtml(fx.away)}${aMark}${aTag}</div>
            </div>
            <div class="fx-card-metrics">
              <span class="fx-metric-lam">&lambda; ${totalLambda.toFixed(2)}</span>
              <span class="fx-metric-sub">O9.5 ${over95Pct}</span>
            </div>
          </div>
        </div>
      `;
    };

    if (!groupByLeague) {
      els.fixturesBody.innerHTML = rows.map(renderMatchRow).join("");
      if (els.fixturesCards) {
        els.fixturesCards.innerHTML = rows.map(renderMatchCard).join("");
      }
    } else {
      const groups = new Map();
      rows.forEach((r) => {
        const key = r.fx.league;
        if (!groups.has(key)) groups.set(key, { leagueFlag: r.lg && r.lg.flag ? r.lg.flag : "", leagueName: r.lg ? r.lg.name : key, items: [] });
        groups.get(key).items.push(r);
      });

      const htmlParts = [];
      const cardParts = [];
      groups.forEach((grp, leagueId) => {
        const isCollapsed = collapsedLeagues.has(leagueId);
        const picksCount = grp.items.filter((i) => i.signal && i.signal.isPick).length;
        const chevron = isCollapsed ? "▸" : "▾";
        htmlParts.push(`
          <tr class="league-group-row" data-group-league="${escapeHtml(leagueId)}">
            <td colspan="7">
              <div class="group-header-content">
                <div class="group-header-left">
                  <span class="group-chevron">${chevron}</span>
                  <span>${grp.leagueFlag ? `<span class="flag-emoji">${grp.leagueFlag}</span>` : ""}${escapeHtml(grp.leagueName)}</span>
                  <span class="group-count-pill">${grp.items.length} matches</span>
                </div>
                <div>
                  ${picksCount > 0 ? `<span class="group-picks-pill">${picksCount} pick${picksCount > 1 ? "s" : ""}</span>` : ""}
                  <span class="hint" style="margin-left:8px;">${isCollapsed ? "Click to expand" : "Click to hide"}</span>
                </div>
              </div>
            </td>
          </tr>
        `);
        cardParts.push(`
          <div class="league-group-card" data-group-league="${escapeHtml(leagueId)}">
            <div class="group-header-left">
              <span class="group-chevron">${chevron}</span>
              <span>${grp.leagueFlag ? `<span class="flag-emoji">${grp.leagueFlag}</span>` : ""}${escapeHtml(grp.leagueName)}</span>
              <span class="group-count-pill">${grp.items.length}</span>
            </div>
            <div>
              ${picksCount > 0 ? `<span class="group-picks-pill">${picksCount} pick${picksCount > 1 ? "s" : ""}</span>` : ""}
            </div>
          </div>
        `);
        if (!isCollapsed) {
          grp.items.forEach((item) => {
            htmlParts.push(renderMatchRow(item));
            cardParts.push(renderMatchCard(item));
          });
        }
      });
      els.fixturesBody.innerHTML = htmlParts.join("");
      if (els.fixturesCards) {
        els.fixturesCards.innerHTML = cardParts.join("");
      }

      if (els.toggleAllGroupsBtn) {
        const allCollapsed = groups.size > 0 && Array.from(groups.keys()).every((k) => collapsedLeagues.has(k));
        els.toggleAllGroupsBtn.textContent = allCollapsed ? "Expand All" : "Collapse All";
      }
    }
  }

  // --- Tracker / LocalStorage ---
  function loadLogs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveLogs(logs) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  }

  function renderTracker() {
    const logs = loadLogs();
    let settled = 0;
    let wins = 0;
    let totalStaked = 0;
    let netProfit = 0;

    logs.forEach((item) => {
      if (item.result === "won" || item.result === "lost" || item.result === "push") {
        settled++;
        totalStaked += item.stake;
        if (item.result === "won") {
          wins++;
          netProfit += item.stake * (item.odds - 1);
        } else if (item.result === "lost") {
          netProfit -= item.stake;
        }
      }
    });

    const winRate = settled > 0 ? ((wins / settled) * 100).toFixed(1) : "0.0";
    const roi = totalStaked > 0 ? ((netProfit / totalStaked) * 100).toFixed(1) : "0.0";
    const pnlCls = netProfit >= 0 ? "text-pos" : "text-neg";

    els.trackerSummary.innerHTML = `
      <div class="summary-chip">Total: <strong>${logs.length}</strong> (Settled ${settled})</div>
      <div class="summary-chip">Win Rate: <strong>${winRate}%</strong></div>
      <div class="summary-chip">Total Staked: <strong>${totalStaked.toLocaleString("en-US", { maximumFractionDigits: 0 })}</strong></div>
      <div class="summary-chip">Net PnL: <strong class="${pnlCls}">${netProfit >= 0 ? "+" : ""}${netProfit.toLocaleString("en-US", { maximumFractionDigits: 0 })}</strong> (ROI ${roi}%)</div>
    `;

    if (logs.length === 0) {
      els.trackerBody.innerHTML = `
        <tr><td colspan="11" style="color: var(--muted); padding: 18px;">No logs yet — click "+ Save to Log" above to record an analysis.</td></tr>
      `;
      if (els.trackerCards) {
        els.trackerCards.innerHTML = `<div style="color: var(--muted); padding: 14px; text-align:center; font-size:0.78rem;">No logs yet — tap "+ Save to Log" above to record an analysis.</div>`;
      }
      return;
    }

    const computePnl = (item) => {
      if (item.result === "won") {
        const v = item.stake * (item.odds - 1);
        return { pnl: `+${v.toFixed(0)}`, pnlClass: "text-pos" };
      }
      if (item.result === "lost") {
        return { pnl: `-${item.stake.toFixed(0)}`, pnlClass: "text-neg" };
      }
      if (item.result === "push") {
        return { pnl: "0", pnlClass: "" };
      }
      return { pnl: "-", pnlClass: "" };
    };

    els.trackerBody.innerHTML = logs
      .map((item, idx) => {
        const { pnl, pnlClass } = computePnl(item);
        return `
          <tr>
            <td>${escapeHtml(item.date)}</td>
            <td title="${escapeHtml(item.note || "")}"><strong>${escapeHtml(item.match)}</strong></td>
            <td>${escapeHtml(item.marketLabel)}</td>
            <td>${Number(item.lambda).toFixed(2)}</td>
            <td>${Number(item.probPct).toFixed(1)}%</td>
            <td>${Number(item.odds).toFixed(2)}</td>
            <td class="${item.evPct >= 0 ? "text-pos" : "text-neg"}">${item.evPct >= 0 ? "+" : ""}${Number(item.evPct).toFixed(1)}%</td>
            <td>${Number(item.stake).toFixed(0)}</td>
            <td>
              <select class="result-select" data-idx="${idx}">
                <option value="pending" ${item.result === "pending" ? "selected" : ""}>Pending</option>
                <option value="won" ${item.result === "won" ? "selected" : ""}>Won</option>
                <option value="lost" ${item.result === "lost" ? "selected" : ""}>Lost</option>
                <option value="push" ${item.result === "push" ? "selected" : ""}>Push</option>
              </select>
            </td>
            <td class="${pnlClass}"><strong>${pnl}</strong></td>
            <td><button class="btn btn-danger btn-xs del-log-btn" data-idx="${idx}" type="button">Delete</button></td>
          </tr>
        `;
      })
      .join("");

    if (els.trackerCards) {
      els.trackerCards.innerHTML = logs
        .map((item, idx) => {
          const { pnl, pnlClass } = computePnl(item);
          return `
            <div class="trk-card">
              <div class="trk-card-top">
                <div>
                  <div class="trk-match">${escapeHtml(item.match)}</div>
                  <div class="trk-mkt">${escapeHtml(item.marketLabel)}</div>
                </div>
                <span class="trk-date">${escapeHtml(item.date)}</span>
              </div>
              <div class="trk-stats-row">
                <div class="trk-stat-cell"><span>Prob / Odds</span><strong>${Number(item.probPct).toFixed(0)}% @ ${Number(item.odds).toFixed(2)}</strong></div>
                <div class="trk-stat-cell"><span>EV%</span><strong class="${item.evPct >= 0 ? "text-pos" : "text-neg"}">${item.evPct >= 0 ? "+" : ""}${Number(item.evPct).toFixed(1)}%</strong></div>
                <div class="trk-stat-cell"><span>Stake</span><strong>${Number(item.stake).toFixed(0)}</strong></div>
                <div class="trk-stat-cell"><span>PnL</span><strong class="${pnlClass}">${pnl}</strong></div>
              </div>
              <div class="trk-card-actions">
                <select class="result-select" data-idx="${idx}">
                  <option value="pending" ${item.result === "pending" ? "selected" : ""}>Pending</option>
                  <option value="won" ${item.result === "won" ? "selected" : ""}>Won</option>
                  <option value="lost" ${item.result === "lost" ? "selected" : ""}>Lost</option>
                  <option value="push" ${item.result === "push" ? "selected" : ""}>Push</option>
                </select>
                <button class="btn btn-danger btn-xs del-log-btn" data-idx="${idx}" type="button">Delete</button>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  function saveCurrentMatchLog() {
    const evInfo = updateEV();
    if (!lastComputed || !evInfo) return;

    const { state, expected } = lastComputed;
    const liveInfo = lastComputed.liveInfo;
    const marketNames = {
      ft: "FT",
      fh: "1H",
      sh: "2H",
      live: liveInfo ? `Live ${liveInfo.minute}' (${liveInfo.currentCorners}c, ${liveInfo.homeScore}-${liveInfo.awayScore})` : "Live",
      home: state.homeName,
      away: state.awayName,
    };
    const sideLabel = evInfo.side === "over" ? "Over" : "Under";
    const lambdaUsed =
      evInfo.market === "home"
        ? expected.homeLambda
        : evInfo.market === "away"
        ? expected.awayLambda
        : evInfo.market === "fh"
        ? expected.totalLambda * state.fhShare
        : evInfo.market === "sh"
        ? expected.totalLambda * (1 - state.fhShare)
        : evInfo.market === "live" && liveInfo
        ? liveInfo.projFinalTotal
        : expected.totalLambda;

    const bankroll = parseFloat(els.bankroll.value) || 0;
    const suggested = evInfo.res.recommendedStake > 0 ? evInfo.res.recommendedStake : Math.round(bankroll * 0.01);

    const logs = loadLogs();
    logs.unshift({
      date: new Date().toISOString().slice(0, 10),
      match: `${state.homeName} vs ${state.awayName}`,
      marketLabel: `${marketNames[evInfo.market]} ${sideLabel} ${evInfo.line}`,
      lambda: Number(lambdaUsed.toFixed(2)),
      probPct: Number((evInfo.res.effectiveModelProb * 100).toFixed(1)),
      odds: Number(evInfo.decOdds.toFixed(2)),
      evPct: Number(evInfo.res.evPercent.toFixed(2)),
      stake: Math.round(suggested),
      result: "pending",
      note: state.matchNote,
    });
    saveLogs(logs);
    renderTracker();
  }

  function csvEscape(val) {
    const s = String(val ?? "");
    return `"${s.replace(/"/g, '""')}"`;
  }

  function exportCSV() {
    const logs = loadLogs();
    if (logs.length === 0) return;
    const headers = ["date", "match", "marketLabel", "lambda", "probPct", "odds", "evPct", "stake", "result", "note"];
    const lines = [headers.join(",")];
    logs.forEach((row) => {
      lines.push(headers.map((h) => csvEscape(row[h])).join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `corner_analytics_logs_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function parseCSVLine(line) {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        out.push(cur);
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  }

  function importCSV(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "").replace(/^\uFEFF/, "");
      const rows = text.split(/\r?\n/).filter((r) => r.trim().length > 0);
      if (rows.length < 2) return;
      const parsed = [];
      for (let i = 1; i < rows.length; i++) {
        const cols = parseCSVLine(rows[i]);
        if (cols.length < 9) continue;
        parsed.push({
          date: cols[0],
          match: cols[1],
          marketLabel: cols[2],
          lambda: parseFloat(cols[3]) || 0,
          probPct: parseFloat(cols[4]) || 0,
          odds: parseFloat(cols[5]) || 1.9,
          evPct: parseFloat(cols[6]) || 0,
          stake: parseFloat(cols[7]) || 0,
          result: ["pending", "won", "lost", "push"].includes(cols[8]) ? cols[8] : "pending",
          note: cols[9] || "",
        });
      }
      if (parsed.length > 0) {
        const existing = loadLogs();
        saveLogs([...parsed, ...existing]);
        renderTracker();
      }
    };
    reader.readAsText(file);
  }

  function bindPillSlicer(container, datasetKey, onPick) {
    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill-btn");
      if (!btn) return;
      container.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      onPick(btn.dataset[datasetKey]);
      renderFixtures();
    });
  }

  // --- Event Listeners ---
  const liveInputs = [
    els.lgHomeAvg,
    els.lgAwayAvg,
    els.homeName,
    els.homeFor,
    els.homeAgainst,
    els.homeMod,
    els.awayName,
    els.awayFor,
    els.awayAgainst,
    els.awayMod,
    els.blendMode,
    els.distMode,
    els.varMultiplier,
    els.fhShare,
    els.matchNote,
    els.liveScope,
    els.liveMinute,
    els.liveCorners,
    els.liveHomeScore,
    els.liveAwayScore,
    els.liveFavMode,
    els.liveTempoAdj,
  ];
  liveInputs.forEach((el) => {
    if (!el) return;
    el.addEventListener("input", recalculate);
    if (el.tagName === "SELECT") el.addEventListener("change", recalculate);
  });

  if (els.liveControlBox) {
    els.liveControlBox.addEventListener("click", (e) => {
      const pBtn = e.target.closest(".live-preset-btn");
      if (!pBtn || !els.liveMinute) return;
      const minVal = parseInt(pBtn.dataset.min, 10);
      if (Number.isFinite(minVal)) {
        els.liveMinute.value = minVal;
        if (els.liveScope && minVal > 45 && els.liveScope.value === "fh") {
          els.liveScope.value = "ft";
        }
        recalculate();
      }
    });
  }

  [els.evMarket, els.evSide, els.evLine, els.oddsFormat, els.evOdds, els.bankroll].forEach((el) => {
    const refreshEVAndChart = () => {
      updateEV();
      if (lastComputed) {
        const useLive = activeTab === "live" || (els.evMarket && els.evMarket.value === "live");
        renderChart(useLive ? lastComputed.liveTotalPMF : lastComputed.totalPMF);
      }
    };
    el.addEventListener("input", refreshEVAndChart);
    if (el.tagName === "SELECT") el.addEventListener("change", refreshEVAndChart);
  });

  els.leaguePreset.addEventListener("change", () => {
    const d = LEAGUE_DEFAULTS[els.leaguePreset.value];
    if (d) {
      els.lgHomeAvg.value = d.home;
      els.lgAwayAvg.value = d.away;
      recalculate();
    }
  });

  els.homeTeamSelect.addEventListener("change", (e) => applyTeamToSide("home", e.target.value));
  els.awayTeamSelect.addEventListener("change", (e) => applyTeamToSide("away", e.target.value));

  els.fixtureSearch.addEventListener("input", renderFixtures);
  els.toggleFixturesBtn.addEventListener("click", () => {
    const hidden = els.fixturesCollapseWrap.style.display === "none";
    els.fixturesCollapseWrap.style.display = hidden ? "" : "none";
  });

  let allLeagueBtnState = "neutral"; // "neutral" | "active" (green) | "excluded" (red)

  function syncLeaguePillsUI() {
    if (!els.fixtureLeaguePills) return;
    const allIds = Array.from(els.fixtureLeaguePills.querySelectorAll(".pill-btn"))
      .map((b) => b.dataset.league)
      .filter((lid) => lid && lid !== "all");
    const isNone = activeFixtureLeagues.size === 0 && excludedFixtureLeagues.size === 0;
    els.fixtureLeaguePills.querySelectorAll(".pill-btn").forEach((b) => {
      const lid = b.dataset.league;
      if (lid === "all") {
        if (allLeagueBtnState === "active") {
          b.classList.add("active");
          b.classList.remove("excluded");
        } else if (allLeagueBtnState === "excluded") {
          b.classList.remove("active");
          b.classList.add("excluded");
        } else {
          b.classList.toggle("active", isNone);
          b.classList.remove("excluded");
        }
      } else {
        b.classList.toggle("active", activeFixtureLeagues.has(lid));
        b.classList.toggle("excluded", excludedFixtureLeagues.has(lid));
      }
    });
  }

  function saveLeagueFilter() {
    try {
      localStorage.setItem(LEAGUE_FILTER_KEY, JSON.stringify(Array.from(activeFixtureLeagues)));
      localStorage.setItem(LEAGUE_EXCLUDE_KEY, JSON.stringify(Array.from(excludedFixtureLeagues)));
    } catch {}
  }

  if (els.fixtureLeaguePills) {
    els.fixtureLeaguePills.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill-btn");
      if (!btn) return;
      const lid = btn.dataset.league;
      if (lid === "all") {
        const allIds = Array.from(els.fixtureLeaguePills.querySelectorAll(".pill-btn"))
          .map((b) => b.dataset.league)
          .filter((id) => id && id !== "all");
        if (allLeagueBtnState === "active") {
          // 2nd click: Green -> Red (Hide All)
          allLeagueBtnState = "excluded";
          activeFixtureLeagues.clear();
          excludedFixtureLeagues = new Set(allIds);
        } else if (allLeagueBtnState === "excluded") {
          // 3rd click: Red -> Neutral / Reset
          allLeagueBtnState = "neutral";
          activeFixtureLeagues.clear();
          excludedFixtureLeagues.clear();
        } else {
          // 1st click: Neutral -> Green (Select / Show All)
          allLeagueBtnState = "active";
          excludedFixtureLeagues.clear();
          activeFixtureLeagues = new Set(allIds);
        }
      } else if (activeFixtureLeagues.has(lid)) {
        allLeagueBtnState = "neutral";
        // 2nd click: Green -> Red (Exclude / Hide)
        activeFixtureLeagues.delete(lid);
        excludedFixtureLeagues.add(lid);
      } else if (excludedFixtureLeagues.has(lid)) {
        // 3rd click: Red -> Neutral
        excludedFixtureLeagues.delete(lid);
      } else {
        // 1st click: Neutral -> Green (Include)
        activeFixtureLeagues.add(lid);
      }
      saveLeagueFilter();
      syncLeaguePillsUI();
      renderFixtures();
    });
  }
  bindPillSlicer(els.dateSlicer, "date", (v) => {
    activeDateFilter = v;
  });
  bindPillSlicer(els.timeSlicer, "time", (v) => {
    activeTimeFilter = v;
  });
  bindPillSlicer(els.signalSlicer, "signal", (v) => {
    activeSignalFilter = v;
  });

  function updateSortLabels() {
    const arrow = activeSortDir === "asc" ? "↑" : "↓";
    els.sortSlicer.querySelectorAll(".pill-btn[data-sort]").forEach((b) => {
      const base = b.dataset.label || b.textContent;
      if (b.dataset.sort === activeSortBy) {
        b.classList.add("active");
        b.textContent = `${base} ${arrow}`;
      } else {
        b.classList.remove("active");
        b.textContent = base;
      }
    });
    if (els.fixturesThead) {
      els.fixturesThead.querySelectorAll(".sortable-th").forEach((th) => {
        const arrowSpan = th.querySelector(".sort-arrow");
        if (th.dataset.sort === activeSortBy) {
          th.classList.add("sort-active");
          if (arrowSpan) arrowSpan.textContent = arrow;
        } else {
          th.classList.remove("sort-active");
          if (arrowSpan) arrowSpan.textContent = "";
        }
      });
    }
  }

  if (els.fixturesThead) {
    els.fixturesThead.addEventListener("click", (e) => {
      const th = e.target.closest(".sortable-th");
      if (!th) return;
      const picked = th.dataset.sort;
      if (picked === activeSortBy) {
        activeSortDir = activeSortDir === "asc" ? "desc" : "asc";
      } else {
        activeSortBy = picked;
        activeSortDir = picked === "prob" || picked === "lam" || picked === "over95" ? "desc" : "asc";
      }
      updateSortLabels();
      renderFixtures();
    });
  }

  if (els.resetFiltersBtn) {
    els.resetFiltersBtn.addEventListener("click", () => {
      allLeagueBtnState = "neutral";
      activeFixtureLeagues.clear();
      excludedFixtureLeagues.clear();
      saveLeagueFilter();
      syncLeaguePillsUI();
      activeDateFilter = "all";
      activeTimeFilter = "all";
      activeSignalFilter = "all";
      activeSortBy = "time";
      activeSortDir = "asc";
      hidePass = false;
      if (els.hidePassBtn) els.hidePassBtn.classList.remove("btn-toggle-active");
      savePrefs();
      collapsedLeagues.clear();
      els.fixtureSearch.value = "";
      [els.fixtureLeaguePills, els.dateSlicer, els.timeSlicer, els.signalSlicer].forEach((c) => {
        if (!c) return;
        c.querySelectorAll(".pill-btn").forEach((b, i) => b.classList.toggle("active", i === 0));
      });
      updateSortLabels();
      renderFixtures();
    });
  }

  els.sortSlicer.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill-btn");
    if (!btn || !btn.dataset.sort) return;
    const picked = btn.dataset.sort;
    if (picked === activeSortBy) {
      activeSortDir = activeSortDir === "asc" ? "desc" : "asc";
    } else {
      activeSortBy = picked;
      activeSortDir = picked === "prob" || picked === "lam" ? "desc" : "asc";
    }
    updateSortLabels();
    renderFixtures();
  });

  if (els.groupByLeagueBtn) {
    els.groupByLeagueBtn.addEventListener("click", () => {
      groupByLeague = !groupByLeague;
      els.groupByLeagueBtn.classList.toggle("btn-toggle-active", groupByLeague);
      if (els.toggleAllGroupsBtn) {
        els.toggleAllGroupsBtn.style.display = groupByLeague ? "" : "none";
      }
      renderFixtures();
    });
  }

  if (els.toggleAllGroupsBtn) {
    els.toggleAllGroupsBtn.addEventListener("click", () => {
      const groupRows = els.fixturesBody.querySelectorAll(".league-group-row");
      const currentIds = Array.from(groupRows).map((r) => r.dataset.groupLeague);
      const allCollapsed = currentIds.length > 0 && currentIds.every((id) => collapsedLeagues.has(id));
      if (allCollapsed) {
        currentIds.forEach((id) => collapsedLeagues.delete(id));
      } else {
        currentIds.forEach((id) => collapsedLeagues.add(id));
      }
      renderFixtures();
    });
  }

  function scrollToAnalysisOnSelect() {
    const isMob = window.innerWidth <= 768;
    const target = isMob ? document.getElementById("secOutput") : document.querySelector(".main-grid");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  els.fixturesBody.addEventListener("click", (e) => {
    const groupRow = e.target.closest(".league-group-row");
    if (groupRow) {
      const lid = groupRow.dataset.groupLeague;
      if (collapsedLeagues.has(lid)) collapsedLeagues.delete(lid);
      else collapsedLeagues.add(lid);
      renderFixtures();
      return;
    }
    const btn = e.target.closest(".load-fx-btn");
    const tr = e.target.closest("tr");
    const fxId = btn ? btn.dataset.id : (tr ? tr.querySelector(".load-fx-btn")?.dataset.id : null);
    if (!fxId) return;
    loadFixture(fxId, true);
    scrollToAnalysisOnSelect();
  });

  if (els.fixturesCards) {
    els.fixturesCards.addEventListener("click", (e) => {
      const grpCard = e.target.closest(".league-group-card");
      if (grpCard) {
        const lid = grpCard.dataset.groupLeague;
        if (collapsedLeagues.has(lid)) collapsedLeagues.delete(lid);
        else collapsedLeagues.add(lid);
        renderFixtures();
        return;
      }
      const card = e.target.closest(".fx-card");
      if (!card || !card.dataset.id) return;
      loadFixture(card.dataset.id, true);
      scrollToAnalysisOnSelect();
    });
  }


  [els.blendMode, els.distMode, els.varMultiplier].forEach((el) => {
    el.addEventListener("input", renderFixtures);
    el.addEventListener("change", renderFixtures);
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeTab = btn.dataset.tab;
      if (activeTab === "live" && els.evMarket && els.evMarket.value !== "live") {
        els.evMarket.value = "live";
        if (lastComputed && lastComputed.liveInfo) {
          els.evLine.value = (Math.round(lastComputed.liveInfo.projFinalTotal) + 0.5).toFixed(1);
        }
        updateEV();
      } else if (activeTab === "sh" && els.evMarket && els.evMarket.value !== "sh") {
        els.evMarket.value = "sh";
        els.evLine.value = "5.5";
        updateEV();
      }
      if (lastComputed) {
        renderMarketTable(lastComputed);
        const useLive = activeTab === "live" || (els.evMarket && els.evMarket.value === "live");
        renderChart(useLive ? lastComputed.liveTotalPMF : lastComputed.totalPMF);
      }
    });
  });

  els.saveLogBtn.addEventListener("click", saveCurrentMatchLog);
  els.exportCsvBtn.addEventListener("click", exportCSV);
  els.importCsvInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) importCSV(file);
    e.target.value = "";
  });

  els.clearLogBtn.addEventListener("click", () => {
    if (loadLogs().length === 0) return;
    localStorage.removeItem(STORAGE_KEY);
    renderTracker();
  });

  els.trackerBody.addEventListener("change", (e) => {
    if (e.target.classList.contains("result-select")) {
      const idx = Number(e.target.dataset.idx);
      const logs = loadLogs();
      if (logs[idx]) {
        logs[idx].result = e.target.value;
        saveLogs(logs);
        renderTracker();
      }
    }
  });

  els.trackerBody.addEventListener("click", (e) => {
    if (e.target.classList.contains("del-log-btn")) {
      const idx = Number(e.target.dataset.idx);
      const logs = loadLogs();
      logs.splice(idx, 1);
      saveLogs(logs);
      renderTracker();
    }
  });


  // --- v13 UX/UI Listeners ---
  if (els.toggleFiltersBtn && els.filtersWrap) {
    els.toggleFiltersBtn.addEventListener("click", () => {
      const hidden = els.filtersWrap.style.display === "none";
      els.filtersWrap.style.display = hidden ? "" : "none";
      els.toggleFiltersBtn.classList.toggle("btn-toggle-active", !hidden);
    });
  }

  if (els.tabContent) {
    els.tabContent.addEventListener("click", (e) => {
      const tr = e.target.closest(".clickable-market-row");
      if (!tr) return;
      const mkt = tr.dataset.market;
      const line = tr.dataset.line;
      const side = tr.dataset.side;
      if (mkt) els.evMarket.value = mkt;
      if (line) els.evLine.value = line;
      if (side) els.evSide.value = side;
      updateEV();
      if (lastComputed) renderChart(activeTab === "live" || (els.evMarket && els.evMarket.value === "live") ? lastComputed.liveTotalPMF : lastComputed.totalPMF);
      const evCard = document.querySelector(".ev-card");
      if (evCard) evCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  [els.oddsFormat, els.bankroll, els.blendMode, els.distMode, els.varMultiplier, els.fhShare].forEach((el) => {
    if (!el) return;
    el.addEventListener("change", savePrefs);
    el.addEventListener("input", savePrefs);
  });

  if (els.oddsFormat) {
    els.oddsFormat.addEventListener("change", () => {
      if (lastComputed) renderMarketTable(lastComputed);
      renderFixtures();
    });
  }

  if (els.groupByLeagueBtn) {
    els.groupByLeagueBtn.addEventListener("click", savePrefs);
  }

  if (els.hidePassBtn) {
    els.hidePassBtn.addEventListener("click", () => {
      hidePass = !hidePass;
      els.hidePassBtn.classList.toggle("btn-toggle-active", hidePass);
      savePrefs();
      renderFixtures();
    });
  }

  // Load saved user preferences
  const savedPrefs = loadPrefs();
  if (savedPrefs.oddsFormat && els.oddsFormat) els.oddsFormat.value = savedPrefs.oddsFormat;
  if (savedPrefs.bankroll && els.bankroll) els.bankroll.value = savedPrefs.bankroll;
  if (savedPrefs.blendMode && els.blendMode) els.blendMode.value = savedPrefs.blendMode;
  if (savedPrefs.distMode && els.distMode) els.distMode.value = savedPrefs.distMode;
  if (savedPrefs.varMultiplier && els.varMultiplier) els.varMultiplier.value = savedPrefs.varMultiplier;
  if (savedPrefs.fhShare && els.fhShare) els.fhShare.value = savedPrefs.fhShare;
  // Keep Group by League OFF on load so league header rows don't appear in front of matches
  groupByLeague = false;
  if (els.groupByLeagueBtn) els.groupByLeagueBtn.classList.remove("btn-toggle-active");
  if (els.toggleAllGroupsBtn) els.toggleAllGroupsBtn.style.display = "none";
  if (typeof savedPrefs.hidePass === "boolean") {
    hidePass = savedPrefs.hidePass;
    if (els.hidePassBtn) els.hidePassBtn.classList.toggle("btn-toggle-active", hidePass);
  }

  // --- v28 Mobile UX Listeners (Quick Bar, Steppers, Stats Collapse, Tracker Cards & Bottom Nav) ---
  if (els.trackerCards) {
    els.trackerCards.addEventListener("change", (e) => {
      if (e.target.classList.contains("result-select")) {
        const idx = Number(e.target.dataset.idx);
        const logs = loadLogs();
        if (logs[idx]) {
          logs[idx].result = e.target.value;
          saveLogs(logs);
          renderTracker();
        }
      }
    });
    els.trackerCards.addEventListener("click", (e) => {
      const delBtn = e.target.closest(".del-log-btn");
      if (delBtn) {
        const idx = Number(delBtn.dataset.idx);
        const logs = loadLogs();
        logs.splice(idx, 1);
        saveLogs(logs);
        renderTracker();
      }
    });
  }

  if (els.mobileQuickBar) {
    els.mobileQuickBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill-btn");
      if (!btn) return;
      const qf = btn.dataset.qfilter;
      if (qf === "all") {
        activeDateFilter = "all";
        activeTimeFilter = "all";
        activeSignalFilter = "all";
        hidePass = false;
        syncSlicerActivePill(els.dateSlicer, "date", "all");
        syncSlicerActivePill(els.timeSlicer, "time", "all");
        syncSlicerActivePill(els.signalSlicer, "signal", "all");
        if (els.hidePassBtn) els.hidePassBtn.classList.remove("btn-toggle-active");
        savePrefs();
      } else if (qf === "today") {
        activeDateFilter = activeDateFilter === "today" ? "all" : "today";
        syncSlicerActivePill(els.dateSlicer, "date", activeDateFilter);
      } else if (qf === "live") {
        activeTimeFilter = activeTimeFilter === "live" ? "all" : "live";
        syncSlicerActivePill(els.timeSlicer, "time", activeTimeFilter);
      } else if (qf === "incoming") {
        activeTimeFilter = activeTimeFilter === "incoming" ? "all" : "incoming";
        syncSlicerActivePill(els.timeSlicer, "time", activeTimeFilter);
      } else if (qf === "hot70") {
        activeSignalFilter = activeSignalFilter === "hot70" ? "all" : "hot70";
        syncSlicerActivePill(els.signalSlicer, "signal", activeSignalFilter);
      } else if (qf === "picks") {
        activeSignalFilter = activeSignalFilter === "picks" ? "all" : "picks";
        syncSlicerActivePill(els.signalSlicer, "signal", activeSignalFilter);
      } else if (qf === "hidepass") {
        hidePass = !hidePass;
        if (els.hidePassBtn) els.hidePassBtn.classList.toggle("btn-toggle-active", hidePass);
        savePrefs();
      }
      renderFixtures();
    });
  }

  // Global delegated - / + Stepper handler
  document.addEventListener("click", (e) => {
    const sBtn = e.target.closest(".step-btn");
    if (!sBtn) return;
    const targetId = sBtn.dataset.target;
    const delta = parseFloat(sBtn.dataset.delta);
    const input = targetId ? document.getElementById(targetId) : null;
    if (!input || !Number.isFinite(delta)) return;

    const cur = parseFloat(input.value) || 0;
    let next = cur + delta;
    const minAttr = parseFloat(input.min);
    const maxAttr = parseFloat(input.max);
    if (Number.isFinite(minAttr)) next = Math.max(minAttr, next);
    if (Number.isFinite(maxAttr)) next = Math.min(maxAttr, next);

    const decimals = Math.abs(delta) < 0.1 ? 2 : Math.abs(delta) < 1 ? 1 : 0;
    input.value = next.toFixed(decimals);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });

  function setStatsExpanded(expanded) {
    if (!els.statsBodyWrap) return;
    els.statsBodyWrap.classList.toggle("mobile-collapsed", !expanded);
    if (els.toggleStatsMobileBtn) {
      els.toggleStatsMobileBtn.textContent = expanded ? "Hide Stats" : "Show / Edit Stats";
    }
  }

  if (els.statsPanelHeader) {
    els.statsPanelHeader.addEventListener("click", (e) => {
      if (window.innerWidth > 768) return;
      const isCollapsed = els.statsBodyWrap && els.statsBodyWrap.classList.contains("mobile-collapsed");
      setStatsExpanded(Boolean(isCollapsed));
      e.stopPropagation();
    });
  }

  if (els.ambEditStatsBtn) {
    els.ambEditStatsBtn.addEventListener("click", () => {
      setStatsExpanded(true);
      const secStats = document.getElementById("secStats");
      if (secStats) secStats.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function activateLiveModeAndScroll() {
    const liveTabBtn = document.querySelector('.tab-btn[data-tab="live"]');
    if (liveTabBtn) liveTabBtn.click();
    const target = els.liveControlBox || document.getElementById("secOutput");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (els.ambGoLiveBtn) {
    els.ambGoLiveBtn.addEventListener("click", activateLiveModeAndScroll);
  }

  if (els.mobileBottomNav) {
    els.mobileBottomNav.addEventListener("click", (e) => {
      const btn = e.target.closest(".mnav-btn");
      if (!btn) return;
      els.mobileBottomNav.querySelectorAll(".mnav-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const dest = btn.dataset.nav;
      if (dest === "fixtures") {
        document.getElementById("secFixtures")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (dest === "output") {
        document.getElementById("secOutput")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (dest === "live") {
        activateLiveModeAndScroll();
      } else if (dest === "value") {
        document.getElementById("secValue")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (dest === "stats") {
        setStatsExpanded(true);
        document.getElementById("secStats")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (dest === "log") {
        document.getElementById("secTracker")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  // On mobile screens, collapse the bulky 5-row filter stack & raw stats form on initial load so matches & output appear immediately
  if (window.innerWidth <= 768) {
    if (els.filtersWrap) els.filtersWrap.style.display = "none";
    if (els.toggleFiltersBtn) els.toggleFiltersBtn.classList.remove("btn-toggle-active");
    setStatsExpanded(false);
  }

  // Initial render with official fixtures & Arsenal vs Man Utd loaded
  populateTeamDropdowns();
  syncLeaguePillsUI();
  updateSortLabels();
  loadFixture("epl_ars_mun", true);
  renderTracker();
})();
