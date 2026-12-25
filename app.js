(function () { "use strict";

  const M = window.CornerModel;
  const D = window.CornerData || { LEAGUES: {}, UPCOMING_FIXTURES: [] };
  const STORAGE_KEY = "corneredge_logs_v1";
  const PAST_STORAGE_KEY = "corneredge_past_v1";
  const PREFS_KEY = "corneredge_prefs_v1";
  const LEAGUE_FILTER_KEY = "corneredge_active_leagues_v1";
  const LEAGUE_EXCLUDE_KEY = "corneredge_excluded_leagues_v1";
  const EV_MODE_KEY = "corneredge_ev_mode_v1";
  const COTW_KEY = "corneredge_cotw_prefs_v1";
  const PAGE_TAB_KEY = "corneredge_active_page_v1";
  const DB_OVERRIDE_KEY = "corneredge_db_overrides_v1";
  const BACKUP_META_KEY = "corneredge_last_backup_v1";
  const API_URL_KEY = "corneredge_api_url_v1";
  const API_CACHE_KEY = "corneredge_api_fixtures_v1";
  const LAST_SYNC_MS_KEY = "corneredge_last_sync_ms_v1";
  const LAST_API_SYNC_MS_KEY = "corneredge_last_api_sync_ms_v1";
  const TOMBSTONE_LOGS_KEY = "corneredge_tombstone_logs_v1";
  const DELTA_SYNC_META_KEY = "corneredge_delta_sync_meta_v1";
  const TOMBSTONE_PAST_KEY = "corneredge_tombstone_past_v1";
  const API_HEALTH_KEY = "corneredge_api_health_v1";
  const AUTO_TUNE_STORAGE_KEY = "corneredge_past_autotune_v1";
  const APP_VERSION = "v85.34";
  const PATCH_LOG = [
    {
      version: "v85.34",
      date: "2026-12-26",
      tag: "Latest",
      items: [
        "<strong>06:00 ICT Daily Trigger + Auto-Fill Corners:</strong> Updated <code>setupDailyMorningTrigger()</code> in <code>Matchlog&amp;Past.gs</code> to run <code>dailyMorningRoutine()</code> at <code>06:00–06:59 ICT</code> (before the 07:00 ICT API-Football quota reset), syncing fixtures and auto-filling up to 6 pending finished matches while skipping any rows already filled manually."
      ]
    },
    {
      version: "v85.33",
      date: "2026-12-26",
      tag: "Automation &amp; Risk",
      items: [
        "<strong>Auto-Fill Actual Corners (Backtest):</strong> Added <code>&#9889; Auto-Fill Corners</code> button in Backtest and <code>autoFillCorners</code> action in <code>Matchlog&amp;Past.gs</code> to fetch finished corner totals from API-Football (capped safely per click) and auto-recalibrate <code>Auto-Tune</code>.",
        "<strong>Bet Ledger Equity Curve, Max Drawdown &amp; Streaks:</strong> Added a lightweight SVG cumulative PnL chart with Max Drawdown and Win/Loss Streak indicators in <code>Bet Ledger</code>.",
        "<strong>Apps Script Version Handshake:</strong> Automatically checks <code>Matchlog&amp;Past.gs</code> deployment version on sync/startup and displays a dismissible warning banner if the backend needs re-deploying."
      ]
    },
    {
      version: "v85.32",
      date: "2026-12-26",
      tag: "Hotfix",
      items: [
        "<strong>Fixed Critical <code>data.js</code> Syntax Bug (Missing Teams Root Cause):</strong> Repaired corrupted league headers across 12 leagues introduced in v85.30 so <code>window.CornerData</code> loads cleanly with all 29 leagues and 365 teams intact.",
        "<strong>Dead Code Removal:</strong> Removed unused <code>formatLastUpdatedIct()</code> helper and legacy <code>#fixtureSearch</code> dead references from <code>app.js</code>."
      ]
    },
    {
      version: "v85.31",
      date: "2026-12-26",
      tag: "Cleanup",
      items: [
        "<strong>Team Data Recovery Guard:</strong> Protected <code>CornerData</code> team lists against stale/empty cache overwrites and added a safe fallback when <code>UPCOMING_FIXTURES</code> is empty.",
        "<strong>Code Cleanup:</strong> Removed duplicate CSS declarations (<code>.cotw-panel</code>, <code>.pick-hot70</code>, unused <code>.past-lean-pass</code>) and redundant comment blocks."
      ]
    },
    {
      version: "v85.30",
      date: "2026-12-26",
      tag: "29 Leagues",
      items: [
        "<strong>Full 29-League Database Completion:</strong> Filled home/away venue splits and removed remaining <code>statsEstimated</code> / <code>againstEstimated</code> flags across all leagues in <code>data.js</code> so every competition can participate in Signal 70 &amp; Auto-Tune.",
        "<strong>Preserves v85.29 &amp; v85.27 Features:</strong> Keeps refreshed 2026/27 figures, <code>Lean OVER / Lean UNDER</code> badges, Backtest <code>&times;</code> + <code>&#8634; Restore Hidden</code>, and <code>LockService</code>."
      ]
    },
    {
      version: "v85.29",
      date: "2026-12-26",
      tag: "Data Refresh",
      items: [
        "<strong>Expanded 2026/27 Data Refresh:</strong> Updated <code>A-League Men</code> (<code>5.78 / 4.17</code> league splits &amp; team corners), <code>Serie A</code> (<code>5.20 / 4.70</code>), <code>La Liga</code> (<code>5.60 / 4.40</code>), and <code>Championship</code> team corner averages in <code>data.js</code>.",
        "<strong>Signal 70 Unlocks for A-League:</strong> Cleared <code>statsEstimated</code> flags on verified A-League Men team rows so matches with confirmed corner stats can qualify."
      ]
    },
    {
      version: "v85.28",
      date: "2026-12-26",
      tag: "Data Refresh",
      items: [
        "<strong>2026-27 Data Snapshot Refresh:</strong> Updated <code>LAST_UPDATED</code> to <code>2026-12-26</code> and refreshed verified Premier League, Bundesliga, and Ligue 1 corner averages in <code>data.js</code>.",
        "<strong>Preserved Unverified Guardrails:</strong> Kept <code>statsEstimated</code> / <code>againstEstimated</code> markers intact on leagues without complete public corner-against splits (such as A-League Men and La Liga)."
      ]
    },
    {
      version: "v85.27",
      date: "2026-12-26",
      tag: "UI &amp; Signals",
      items: [
        "<strong>Full Over/Under Direction Predictions (Lean OVER / Lean UNDER):</strong> Replaced generic <code>Pass</code> labels on sub-58% matches with directional <code>Lean OVER</code> / <code>Lean UNDER</code> pills (dashed subtle border, soft mint/coral text, no <code>&ge;odds</code> target) so every fixture displays its model prediction while keeping <code>&ge;58%</code> Picks visually distinct.",
        "<strong>Unified Filters, EV &amp; Backtest Grading:</strong> Updated <code>Hide Pass</code> to <code>Hide Lean</code>, unlocked <code>Over Only</code> / <code>Under Only</code> filters to cover all matches (combinable with <code>Hide Lean</code>), updated EV/Backtest tiers to <code>&lt;58% LEAN</code> &amp; <code>Lean Hit / Lean Miss</code>, and preserved backward compatibility with legacy <code>Pass</code> rows in Google Sheets."
      ]
    },
    {
      version: "v85.26",
      date: "2026-12-26",
      tag: "Backtest &amp; Sync",
      items: [
        "<strong>Backtest Hide/Delete (&times;) for All Matches &amp; 1-Click Restore:</strong> Enabled <code>&times;</code> on API Schedule and custom Backtest matches with cross-device <code>deletedPastIds</code> sync, instant Auto-Tune recalibration, 2-way <code>Past_Backtest</code> row deletion, and a contextual <code>&#8634; Restore Hidden</code> button.",
        "<strong>Timestamp-Aware Backtest Sync &amp; Sheet Write Lock:</strong> Added <code>updatedAt</code> conflict resolution for <code>Actual Corners</code> edits across devices and <code>LockService</code> concurrency protection in <code>Matchlog&amp;Past.gs</code>.",
        "<strong>Signal 70 Focus Stepper &amp; ICT Matchday Window:</strong> Upgraded Signal 70 <code>Focus</code> mode with <code>&#9664; 1 / N &#9654;</code> navigation, aligned API-Football 2-day fetches to <code>Asia/Bangkok</code> dates, and added A-League team aliases."
      ]
    },
    {
      version: "v85.25",
      date: "2026-12-25",
      tag: "UI &amp; Bugfix",
      items: [
        "<strong>Signal 70 Direction Theme (UNDER = Red / OVER = Emerald):</strong> Styled <code>.cotw-card--under</code> with coral-red left accent, subtle red card tint, and <code>▼ UNDER</code> pill, while <code>.cotw-card--over</code> uses emerald-teal with <code>▲ OVER</code>.",
        "<strong>Fixed JS IIFE Syntax Regression:</strong> Removed stray closing brace from v85.24 that halted <code>app.js</code> initialization and hid fixtures.",
        "<strong>A-League 2-Day Window &amp; Cross-Device Tombstones:</strong> Preserved 2-day API-Football lookahead and <code>deletedPastIds</code> / <code>deletedLogIds</code> forwarding in <code>Matchlog&amp;Past.gs</code>."
      ]
    },
    {
      version: "v85.15",
      date: "2026-12-24",
      tag: "UI &amp; Sync",
      items: [ "<strong>Fixed Tab Switching &amp; Vertical Stacking Bug:</strong> Restored isolated sheet switching across <code>#secConfidentWeek</code>, <code>#secFixtures</code>, <code>main.main-grid</code>, <code>#secPast</code>, and <code>#secTracker</code> so <code>Analysis &amp; Fixtures</code>, <code>Backtest</code>, and <code>Bet Ledger</code> never stack on top of each other.", "<strong>Compact Separated Sheet Tabs:</strong> Slimmer top workspace bar with separated sheet-tab buttons and synchronized mobile navigation state.", "<strong>Safe 2-Way Sheet Sync Guard:</strong> Prevented full Smart Sync from clearing <code>Actual Corners</code> entered directly in Google Sheets (<code>Past_Backtest</code>) and added timestamp-aware <code>MatchLog</code> status sync."
      ]
    },
    {
      version: "v85.9",
      date: "2026-12-24",
      tag: "Update",
      items: [ "<strong>Sheet-Only Smart Sync (0 API Quota):</strong> Normal Smart Sync performs 2-way sync directly with Google Sheets; use Shift+Click or Force API Sync for live API fetches.", "<strong>Daily 08:00 ICT Trigger &amp; 1-Request UTC Saver:</strong> Added setupDailyMorningTrigger() and reduced API-Football to 1 UTC matchday request.", "<strong>Unified Bet Ledger UI &amp; Sheet Theme:</strong> Upgraded Bet Ledger web UI and MatchLog Google Sheet theme to match peers."
      ]
    },
    {
      version: "v85.8",
      date: "2026-12-24",
      tag: "Feature",
      items: [ "<strong>Backtest &amp; Bet Ledger UI:</strong> Renamed tabs and actions to <code>Backtest</code> and <code>Bet Ledger</code>, and shrank hidden <code>Signal 70</code> into a single slim bar.", "<strong>Smart Sync Last Updated Badge:</strong> Added persistent ICT timestamp badge next to <code>Smart Sync</code>.", "<strong>Bet Ledger &rarr; Google Sheets (MatchLog):</strong> Auto-pushes new bets, settled <code>Won/Lost/Push</code> status, and <code>PnL</code> to <code>MatchLog</code> with permanent <code>logId</code> deduplication.", "<strong>Backtest 2-Way Sheet Sync &amp; Team/League Auto-Tune:</strong> Pulls and pushes <code>Past_Backtest</code> records (header-aware) and uses Empirical Bayes Shrinkage to calibrate future League and Team projections."
      ]
    },
    {
      version: "v85.7",
      date: "2026-12-24",
      tag: "Hotfix",
      items: [ "<strong>Critical JS Syntax Hotfix:</strong> Removed stray duplicate tail block in <code>app.js</code> that caused a startup <code>SyntaxError</code> and froze UI clicks in v85.6.", "<strong>Cache-Busting &amp; Resilient Local Cache:</strong> Added <code>?v=85.7</code> asset query tags in <code>index.html</code> and normalized cached <code>localStorage</code> fixtures on startup.", "<strong>Apps Script Key-Wipe Protection:</strong> Moved <code>syncAllApiFixtures</code> to top default Run target in <code>Matchlog&amp;Past.gs</code>, blocked empty <code>setFdApiKey()</code> overwrites, and retained 7 days of finished matches for <code>Past</code> grading."
      ]
    },
    {
      version: "v85.6",
      date: "2026-12-24",
      tag: "Smart Sync",
      items: [ "<strong>Smart Sync UX &amp; Error Diagnostics:</strong> Added live button spinner, double-click lock, floating status toast across all tabs/mobile, auto-save URL from Settings input, and clear HTML/CORS login detection.", "<strong>Apps Script v85.6 Hardening:</strong> Fixed <code>TIMEZONE</code> references, locked Google Sheets plain-text cell formatting, added 3-minute <code>smartSync</code> cooldown, set API-Football to 2-day Free Plan window, and preserved recent finished matches for <code>Past</code> grading."
      ]
    },
    {
      version: "v85.5",
      date: "2026-12-24",
      tag: "29 Leagues",
      items: [ "<strong>Full 29-League Coverage:</strong> Restored the final 6 European leagues (Pro League, Süper Lig, Swiss Super League, Eliteserien, Allsvenskan, Superliga) to <code>data.js</code>, <code>app.js</code>, and <code>Matchlog&amp;Past.gs</code>.", "<strong>Zero Extra Quota Cost:</strong> All 18 extra leagues/cups are filtered from the same 7-day date-based API-Football fetch (still 7 req/sync)."
      ]
    },
    {
      version: "v85.4",
      date: "2026-12-24",
      tag: "API-Football",
      items: [ "<strong>API-Football Integration (12 Extra Leagues):</strong> Added <code>API_FOOTBALL_KEY</code> support in <code>Matchlog&amp;Past.gs</code> (7-day date-based fetch, ~7 req/sync) with priority deduplication (<code>manual &gt; fd &gt; apifb &gt; oldb</code>).", "<strong>Restored 12 Leagues &amp; Cups (23 Total):</strong> Restored UEL, UECL, FA Cup, EFL Cup, DFB-Pokal, Copa del Rey, Coppa Italia, Coupe de France, J1 League, A-League Men, Saudi Pro League, and Spain Segunda.", "<strong>Fixed 9.5 Baseline Preserved:</strong> Reference scan line remains strictly locked to <code>9.5</code>."
      ]
    },
    {
      version: "v85.3",
      date: "2026-12-23",
      tag: "Baseline",
      items: [ "<strong>Fixed 9.5 Baseline:</strong> Locked reference scan line strictly to <code>9.5</code> and removed <code>8.5 / 10.0 / 10.5</code> switcher options.", "<strong>API-Only League List (11 Leagues):</strong> Removed non-API leagues and domestic cups from Database, Presets, and League Filter (kept 10 <code>football-data.org</code> leagues + <code>2. Bundesliga</code> via OpenLigaDB).", "<strong>Auto-Prune Saved League Filters:</strong> Automatically clears stale non-API league IDs from localStorage on startup."
      ]
    },
    {
      version: "v85.2",
      date: "2026-12-23",
      tag: "UI",
      items: [ "<strong>Version Badge &amp; Patch Log Modal:</strong> Added clickable <code>v85.2 · Patch Notes</code> pill in the top bar with full release history and Esc-to-close support.", "<strong>Backup Metadata:</strong> Full Backup (.json) now records the active app version automatically."
      ]
    },
    {
      version: "v85.1",
      date: "2026-12-23",
      tag: "Hotfix",
      items: [ "<strong>JS Syntax &amp; Startup Fix:</strong> Repaired regex escaping in <code>normTeamLookup</code> and <code>parseSmartPasteLines</code>, and moved API-First initialization out of the Stats Drawer close handler."
      ]
    },
    {
      version: "v85",
      date: "2026-12-23",
      tag: "API-First",
      items: [ "<strong>API-First Schedule Sync:</strong> Integrated <code>football-data.org</code> (10 core leagues, <code>fd_*</code>) + <code>OpenLigaDB</code> (<code>oldb_*</code>) via Apps Script, removed ESPN 403, and added priority deduplication (<code>manual &gt; fd &gt; oldb</code>).", "<strong>Push-Aware Baseline (10.0):</strong> Added <code>10.0</code> scan line, <code>NL xx%</code> (No-Loss = Win + Push) badges, Push-aware Bet Value Check, and <code>PUSH</code> grading in Past.", "<strong>UI Cleanup:</strong> Removed <code>Search team...</code> from Fixtures and consolidated API URL, <code>Reset Sheet &amp; Sync Fresh</code>, and <code>Smart Paste</code> inside Settings."
      ]
    },
    {
      version: "v79",
      date: "2026-12-21",
      tag: "Core UI",
      items: [ "<strong>Home/Away Splits &amp; Local DB Overrides:</strong> Calibrated Top 5 venue splits, added editable Team/League overrides, and Last 5–6 Recent Form blending.", "<strong>Fair Line &amp; Per-League Past Breakdown:</strong> Added 50/50 Fair Line badges, quick Scan Line switcher, collapsible League Accuracy/Bias cards, and Single-File Full Backup (.json)."
      ]
    },
    {
      version: "v77 – v78",
      date: "2026-12-19",
      tag: "Backtest",
      items: [ "<strong>Past Model Accuracy Sheet:</strong> Dedicated backtest tab with 1-step actual corner grading, MAE/Bias metrics, and CSV export/import.", "<strong>Saudi Pro League:</strong> Added 18 teams tagged <code>EST</code> so they stay excluded from Signal 70 until verified."
      ]
    },
    {
      version: "v74 – v76",
      date: "2026-12-16",
      tag: "In-Play &amp; UI",
      items: [ "<strong>1H In-Play Mode:</strong> Added <code>FT / 1H</code> scope switch inside In-Play State with stoppage-time effective minutes and Bayesian tempo.", "<strong>Minimalist Palette + Gold 70%+:</strong> Monochrome zinc theme with emerald/rose EV cues and gold highlights reserved strictly for 70%+ picks."
      ]
    }
  ];

  const LEAGUE_META_DISPLAY = {
    epl: { flagClass: "flag-gb-eng", country: "England", label: "Premier League" },
    championship: { flagClass: "flag-gb-eng", country: "England", label: "Championship" },
    facup: { flagClass: "flag-gb-eng", country: "England", label: "FA Cup" },
    eflcup: { flagClass: "flag-gb-eng", country: "England", label: "EFL Cup" },
    bundesliga: { flagClass: "flag-de", country: "Germany", label: "Bundesliga" },
    bundesliga2: { flagClass: "flag-de", country: "Germany", label: "2. Bundesliga" },
    dfbpokal: { flagClass: "flag-de", country: "Germany", label: "DFB-Pokal" },
    laliga: { flagClass: "flag-es", country: "Spain", label: "La Liga" },
    segunda: { flagClass: "flag-es", country: "Spain", label: "Segunda" },
    copadelrey: { flagClass: "flag-es", country: "Spain", label: "Copa del Rey" },
    seriea: { flagClass: "flag-it", country: "Italy", label: "Serie A" },
    coppaitalia: { flagClass: "flag-it", country: "Italy", label: "Coppa Italia" },
    ligue1: { flagClass: "flag-fr", country: "France", label: "Ligue 1" },
    coupedefrance: { flagClass: "flag-fr", country: "France", label: "Coupe de France" },
    ucl: { flagClass: "flag-eu", country: "Europe", label: "UEFA Champions League" },
    uel: { flagClass: "flag-eu", country: "Europe", label: "UEFA Europa League" },
    uecl: { flagClass: "flag-eu", country: "Europe", label: "UEFA Conference League" },
    eredivisie: { flagClass: "flag-nl", country: "Netherlands", label: "Eredivisie" },
    ligaportugal: { flagClass: "flag-pt", country: "Portugal", label: "Liga Portugal" },
    brazil_serie_a: { flagClass: "flag-br", country: "Brazil", label: "Brazil Serie A" },
    j1: { flagClass: "flag-jp", country: "Japan", label: "J1 League" },
    aleague: { flagClass: "flag-au", country: "Australia", label: "A-League Men" },
    saudi: { flagClass: "flag-sa", country: "Saudi Arabia", label: "Saudi Pro League" },
    proleague: { flagClass: "flag-be", country: "Belgium", label: "Pro League" },
    superlig: { flagClass: "flag-tr", country: "Turkey", label: "Süper Lig" },
    swiss: { flagClass: "flag-ch", country: "Switzerland", label: "Super League" },
    eliteserien: { flagClass: "flag-no", country: "Norway", label: "Eliteserien" },
    allsvenskan: { flagClass: "flag-se", country: "Sweden", label: "Allsvenskan" },
    superliga: { flagClass: "flag-dk", country: "Denmark", label: "Superliga" },
  };

  const els = {
    leaguePreset: document.getElementById("leaguePreset"),
    lgHomeAvg: document.getElementById("lgHomeAvg"),
    lgAwayAvg: document.getElementById("lgAwayAvg"),
    homeName: document.getElementById("homeName"),
    homeFor: document.getElementById("homeFor"),
    homeAgainst: document.getElementById("homeAgainst"),
    homeRecentFor: document.getElementById("homeRecentFor"),
    homeRecentAgainst: document.getElementById("homeRecentAgainst"),
    saveHomeOverrideBtn: document.getElementById("saveHomeOverrideBtn"),
    homeMod: document.getElementById("homeMod"),
    homeModLabel: document.getElementById("homeModLabel"),
    awayName: document.getElementById("awayName"),
    awayFor: document.getElementById("awayFor"),
    awayAgainst: document.getElementById("awayAgainst"),
    awayRecentFor: document.getElementById("awayRecentFor"),
    awayRecentAgainst: document.getElementById("awayRecentAgainst"),
    saveAwayOverrideBtn: document.getElementById("saveAwayOverrideBtn"),
    awayMod: document.getElementById("awayMod"),
    awayModLabel: document.getElementById("awayModLabel"),
    blendMode: document.getElementById("blendMode"),
    distMode: document.getElementById("distMode"),
    varMultiplier: document.getElementById("varMultiplier"),
    dispField: document.getElementById("dispField"),
    recentWeight: document.getElementById("recentWeight"),
    fhShare: document.getElementById("fhShare"),
    matchNote: document.getElementById("matchNote"),
    kpiHomeLabel: document.getElementById("kpiHomeLabel"),
    kpiHomeVal: document.getElementById("kpiHomeVal"),
    kpiAwayLabel: document.getElementById("kpiAwayLabel"),
    kpiAwayVal: document.getElementById("kpiAwayVal"),
    kpiTotalVal: document.getElementById("kpiTotalVal"),
    kpiModeRange: document.getElementById("kpiModeRange"),
    chartTitleText: document.getElementById("chartTitleText"),
    distChart: document.getElementById("distChart"),
    tabContent: document.getElementById("tabContent"),
    closeStatsDrawerBtn: document.getElementById("closeStatsDrawerBtn"),
    evMarket: document.getElementById("evMarket"),
    evMarketPills: document.getElementById("evMarketPills"),
    evSide: document.getElementById("evSide"),
    evSidePills: document.getElementById("evSidePills"),
    evLine: document.getElementById("evLine"),
    oddsFormat: document.getElementById("settingsOddsFormat"),
    evOddsFormatTag: document.getElementById("evOddsFormatTag"),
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
    trackerCalibration: document.getElementById("trackerCalibration"),
    trackerBody: document.getElementById("trackerBody"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    importCsvInput: document.getElementById("importCsvInput"),
    clearLogBtn: document.getElementById("clearLogBtn"),
    homeTeamSelect: document.getElementById("homeTeamSelect"),
    awayTeamSelect: document.getElementById("awayTeamSelect"),
    matchCountBadge: document.getElementById("matchCountBadge"),
    signalSummaryBadge: document.getElementById("signalSummaryBadge"),
    toggleFiltersBtn: document.getElementById("toggleFiltersBtn"),
    filtersWrap: document.getElementById("filtersWrap"),
    activeFiltersBar: document.getElementById("activeFiltersBar"),
    activeFiltersChips: document.getElementById("activeFiltersChips"),
    scanLineSwitch: document.getElementById("scanLineSwitch"),
    filterLineLabel: document.getElementById("filterLineLabel"),
    thOverLineLabel: document.getElementById("thOverLineLabel"),
    thPickLineLabel: document.getElementById("thPickLineLabel"),
    groupByLeagueBtn: document.getElementById("groupByLeagueBtn"),
    toggleAllGroupsBtn: document.getElementById("toggleAllGroupsBtn"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    fixturesThead: document.getElementById("fixturesThead"),
    toggleFixturesBtn: document.getElementById("toggleFixturesBtn"),
    fixturesCollapseWrap: document.getElementById("fixturesCollapseWrap"),
    dateSlicer: document.getElementById("dateSlicer"),
    datePickerBtn: document.getElementById("datePickerBtn"),
    datePickerLabel: document.getElementById("datePickerLabel"),
    datePickerBackdrop: document.getElementById("datePickerBackdrop"),
    datePickerPopup: document.getElementById("datePickerPopup"),
    dpMonthTitle: document.getElementById("dpMonthTitle"),
    dpPrevMonth: document.getElementById("dpPrevMonth"),
    dpNextMonth: document.getElementById("dpNextMonth"),
    dpGrid: document.getElementById("dpGrid"),
    dpTodayBtn: document.getElementById("dpTodayBtn"),
    dpClearBtn: document.getElementById("dpClearBtn"),
    timeSlicer: document.getElementById("timeSlicer"),
    signalSlicer: document.getElementById("signalSlicer"),
    sortSlicer: document.getElementById("sortSlicer"),
    hidePassBtn: document.getElementById("hidePassBtn"),
    hideEstimatedBtn: document.getElementById("hideEstimatedBtn"),
    fixturesBody: document.getElementById("fixturesBody"),
    fixturesCards: document.getElementById("fixturesCards"),
    mobileQuickBar: document.getElementById("mobileQuickBar"),
    trackerCards: document.getElementById("trackerCards"),
    statsBodyWrap: document.getElementById("statsBodyWrap"),
    ambTeams: document.getElementById("ambTeams"),
    ambMeta: document.getElementById("ambMeta"),
    ambEditStatsBtn: document.getElementById("ambEditStatsBtn"),
    ambGoLiveBtn: document.getElementById("ambGoLiveBtn"),
    mobileBottomNav: document.getElementById("mobileBottomNav"),
    secConfidentWeek: document.getElementById("secConfidentWeek"),
    cotwBody: document.getElementById("cotwBody"),
    cotwCards: document.getElementById("cotwCards"),
    cotwCountBadge: document.getElementById("cotwCountBadge"),
    cotwToggleHideBtn: document.getElementById("cotwToggleHideBtn"),
    cotwViewListBtn: document.getElementById("cotwViewListBtn"),
    cotwViewTabBtn: document.getElementById("cotwViewTabBtn"),
    topPageTabs: document.getElementById("topPageTabs"),
    topPastCountBadge: document.getElementById("topPastCountBadge"),
    mobilePastCountBadge: document.getElementById("mobilePastCountBadge"),
    topLogCountBadge: document.getElementById("topLogCountBadge"),
    mobileLogCountBadge: document.getElementById("mobileLogCountBadge"),
    secPast: document.getElementById("secPast"),
    pastSummary: document.getElementById("pastSummary"),
    pastLeagueBreakdownWrap: document.getElementById("pastLeagueBreakdownWrap"),
    togglePastLeagueBtn: document.getElementById("togglePastLeagueBtn"),
    pastLeagueToggleText: document.getElementById("pastLeagueToggleText"),
    pastLeagueChevron: document.getElementById("pastLeagueChevron"),
    pastLeagueGrid: document.getElementById("pastLeagueGrid"),
    pastModelColHeader: document.getElementById("pastModelColHeader"),
    pastScopeSlicer: document.getElementById("pastScopeSlicer"),
    pastFilterSlicer: document.getElementById("pastFilterSlicer"),
    pastLeagueFilter: document.getElementById("pastLeagueFilter"),
    pastSearch: document.getElementById("pastSearch"),
    pastBody: document.getElementById("pastBody"),
    pastCards: document.getElementById("pastCards"),
    toggleAddPastBtn: document.getElementById("toggleAddPastBtn"),
    restoreHiddenPastBtn: document.getElementById("restoreHiddenPastBtn"),
    autoFillCornersBtn: document.getElementById("autoFillCornersBtn"),
    trackerEquityWrap: document.getElementById("trackerEquityWrap"),
    trackerRiskPills: document.getElementById("trackerRiskPills"),
    trackerEquityChart: document.getElementById("trackerEquityChart"),
    versionMismatchBanner: document.getElementById("versionMismatchBanner"),
    versionMismatchText: document.getElementById("versionMismatchText"),
    dismissVersionMismatchBtn: document.getElementById("dismissVersionMismatchBtn"),
    pastAddBox: document.getElementById("pastAddBox"),
    pastAddDate: document.getElementById("pastAddDate"),
    pastAddLeague: document.getElementById("pastAddLeague"),
    pastAddHome: document.getElementById("pastAddHome"),
    pastAddAway: document.getElementById("pastAddAway"),
    pastAddActual: document.getElementById("pastAddActual"),
    pastAddSubmitBtn: document.getElementById("pastAddSubmitBtn"),
    exportPastCsvBtn: document.getElementById("exportPastCsvBtn"),
    importPastCsvInput: document.getElementById("importPastCsvInput"),
    clearPastBtn: document.getElementById("clearPastBtn"),
    secTracker: document.getElementById("secTracker"),
    secFixtures: document.getElementById("secFixtures"),
    evModeHint: document.getElementById("evModeHint"),
    evInlineLiveBox: document.getElementById("evInlineLiveBox"),
    evLiveScopeSwitch: document.getElementById("evLiveScopeSwitch"),
    evInlinePresets: document.getElementById("evInlinePresets"),
    evLiveMinLabel: document.getElementById("evLiveMinLabel"),
    evInlineStateBadge: document.getElementById("evInlineStateBadge"),
    evLiveMin: document.getElementById("evLiveMin"),
    evLiveHomeScore: document.getElementById("evLiveHomeScore"),
    evLiveAwayScore: document.getElementById("evLiveAwayScore"),
    evLiveHomeCorners: document.getElementById("evLiveHomeCorners"),
    evLiveAwayCorners: document.getElementById("evLiveAwayCorners"),
    evLiveHomeRC: document.getElementById("evLiveHomeRC"),
    evLiveAwayRC: document.getElementById("evLiveAwayRC"),
  };

  let activeTab = "ft";
  let activeFixtureLeagues = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LEAGUE_FILTER_KEY) || "null");
      if (Array.isArray(saved) && saved.length > 0) return new Set(saved.filter((id) => Boolean(D.LEAGUES && D.LEAGUES[id])));
    } catch {}
    return new Set();
  })();

  let clearLogArmed = false;
  let clearLogTimer = null;
  function disarmClearLogBtn() {
    clearLogArmed = false;
    if (clearLogTimer) {
      clearTimeout(clearLogTimer);
      clearLogTimer = null;
    }
    if (els.clearLogBtn) {
      els.clearLogBtn.classList.remove("btn-danger-armed");
      els.clearLogBtn.textContent = "Clear Ledger";
    }
  }

  let clearPastArmed = false;
  let clearPastTimer = null;
  function disarmClearPastBtn() {
    clearPastArmed = false;
    if (clearPastTimer) {
      clearTimeout(clearPastTimer);
      clearPastTimer = null;
    }
    if (els.clearPastBtn) {
      els.clearPastBtn.classList.remove("btn-danger-armed");
      els.clearPastBtn.textContent = "Clear Backtest";
    }
  }

  let excludedFixtureLeagues = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LEAGUE_EXCLUDE_KEY) || "null");
      if (Array.isArray(saved) && saved.length > 0) return new Set(saved.filter((id) => Boolean(D.LEAGUES && D.LEAGUES[id])));
    } catch {}
    return new Set();
  })();
  let activeDateFilter = "all";
  let dpCursorYear = 2026;
  let dpCursorMonth = 11; // 0-indexed (Dec 2026)
  let activeTimeFilter = "all";
  let activeSignalFilter = "all";
  let activeSortBy = "time";
  let activeSortDir = "asc";
  let groupByLeague = false;
  let hidePass = false;
  let hideEstimated = false;
  let collapsedLeagues = new Set();
  let activeFixtureId = "";
  let lastComputed = null;

  let evCheckMode = "pre";
  let evLiveScope = "ft";
  try {
    const savedMode = localStorage.getItem(EV_MODE_KEY);
    if (savedMode === "live" || savedMode === "pre") evCheckMode = savedMode;
  } catch {}

  let cotwHidden = false;
  let cotwTabMode = false;
  let cotwFocusIdx = 0;
  try {
    const p = JSON.parse(localStorage.getItem(COTW_KEY) || "{}");
    cotwHidden = Boolean(p.hidden);
    cotwTabMode = Boolean(p.tabMode);
  } catch {}

  let activePageTab = "analysis";
  try {
    const savedPage = localStorage.getItem(PAGE_TAB_KEY);
    if (savedPage === "tracker" || savedPage === "past" || savedPage === "analysis") activePageTab = savedPage;
  } catch {}

  let activeScanLine = 9.5;
  let activePastScope = "finished";
  let activePastFilter = "all";
  let activePastLeague = "all";
  let pastLeagueBreakdownOpen = false;

  function getIctDateString(nowMs = Date.now()) {
    return new Date(nowMs + 7 * 3600 * 1000).toISOString().slice(0, 10);
  }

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
          recentWeight: els.recentWeight ? els.recentWeight.value : "0.35",
          fhShare: els.fhShare.value,
          scanLine: activeScanLine,
          groupByLeague,
          hidePass,
          hideEstimated,
        })
      );
    } catch {}
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderLeagueMiniFlag(leagueId, lg) {
    const meta = LEAGUE_META_DISPLAY[leagueId];
    const title = escapeHtml(lg ? lg.name : leagueId);
    if (meta && meta.flagClass) {
      return `<span class="fx-lg-mini fx-lg-flag ${meta.flagClass}" title="${title}" aria-label="${title}"></span>`;
    }
    const fallback = lg && lg.flag ? lg.flag : escapeHtml((leagueId || "").toUpperCase().slice(0, 3));
    return `<span class="fx-lg-mini" title="${title}">${fallback}</span>`;
  }

  function getActiveFixturesWindow(nowMs = Date.now()) {
    const all = D.UPCOMING_FIXTURES || [];
    const hasUnfinished = all.some((f) => {
      const kMs = f.kickoffISO ? new Date(f.kickoffISO).getTime() : NaN;
      return Number.isFinite(kMs) && kMs + 120 * 60 * 1000 >= nowMs;
    });
    if (!hasUnfinished) return all;
    return all.filter((fx) => {
      if (!fx.kickoffISO) return true;
      const kMs = new Date(fx.kickoffISO).getTime();
      return !Number.isFinite(kMs) || nowMs <= kMs + 120 * 60 * 1000;
    });
  }

  function loadDbOverrides() {
    try {
      const raw = JSON.parse(localStorage.getItem(DB_OVERRIDE_KEY) || "{}");
      return {
        leagues: (raw && typeof raw.leagues === "object" && raw.leagues) || {},
        teams: (raw && typeof raw.teams === "object" && raw.teams) || {},
      };
    } catch {
      return { leagues: {}, teams: {} };
    }
  }

  function saveDbOverrides(ov) {
    try {
      localStorage.setItem(DB_OVERRIDE_KEY, JSON.stringify(ov));
    } catch {}
    refreshSettingsDbMeta();
  }

  function countDbOverrides(ov = loadDbOverrides()) {
    return Object.keys(ov.leagues || {}).length + Object.keys(ov.teams || {}).length;
  }

  let pastCalibrationState = { gradedCount: 0, leagues: {}, teams: {} };
  let autoTuneFromPast = true;
  try {
    const savedAutoTune = localStorage.getItem("corneredge_past_autotune_v1");
    if (savedAutoTune === "0") autoTuneFromPast = false;
  } catch {}

  function getEffectiveLeague(leagueId, skipAutoTune = false) {
    const base = D.LEAGUES && D.LEAGUES[leagueId];
    if (!base) return null;
    const ov = loadDbOverrides().leagues[leagueId];
    const merged = ov ? { ...base, ...ov } : { ...base };
    if (!skipAutoTune && autoTuneFromPast && pastCalibrationState.leagues[leagueId]) {
      const fL = pastCalibrationState.leagues[leagueId].factor;
      merged.lgHomeAvg = Number((merged.lgHomeAvg * fL).toFixed(3));
      merged.lgAwayAvg = Number((merged.lgAwayAvg * fL).toFixed(3));
    }
    return merged;
  }

  function applyTeamOverride(leagueId, team, skipAutoTune = false) {
    if (!team) return null;
    const ov = loadDbOverrides().teams[`${leagueId}::${team.name}`];
    const merged = ov ? { ...team, ...ov } : { ...team };
    if (ov && ov.verified) {
      merged.statsEstimated = false;
      merged.againstEstimated = false;
    }
    if (!skipAutoTune && autoTuneFromPast) {
      const lgCal = pastCalibrationState.leagues[leagueId];
      const fL = lgCal ? lgCal.factor : 1.0;
      const nk = normTeamLookup(merged.name);
      const tCal = pastCalibrationState.teams[`${leagueId}::${nk}`] || pastCalibrationState.teams[nk];
      const fT = tCal ? tCal.factor : 1.0;
      const mult = fL * fT;
      if (Math.abs(mult - 1.0) > 0.0005) {
        ["forAvg", "againstAvg", "homeFor", "homeAgainst", "awayFor", "awayAgainst", "recentFor", "recentAgainst"].forEach((k) => {
          if (merged[k] !== undefined && merged[k] !== null && Number.isFinite(Number(merged[k]))) {
            merged[k] = Number((Number(merged[k]) * mult).toFixed(3));
          }
        });
      }
    }
    return merged;
  }

  function getCompetitionTeams(leagueId) {
    const lg = getEffectiveLeague(leagueId);
    if (!lg) return [];
    const seen = new Map();
    const collect = (lid) => {
      const src = getEffectiveLeague(lid);
      if (!src || !Array.isArray(src.teams)) return;
      src.teams.forEach((t) => {
        if (!seen.has(t.name)) {
          seen.set(t.name, { sourceLeagueId: lid, team: applyTeamOverride(lid, t) });
        }
      });
    };
    collect(leagueId);
    if (seen.size === 0 && Array.isArray(lg.parentLeagues)) {
      lg.parentLeagues.forEach(collect);
    }
    return Array.from(seen.values()).sort((a, b) => a.team.name.localeCompare(b.team.name));
  }

  function formatDateGroupLabel(dg) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(dg)) {
      const [y, m, d] = dg.split("-").map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      return `${days[dt.getUTCDay()]} ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
    }
    return dg;
  }

  function isDraftLeague(leagueId) {
    const ov = loadDbOverrides().leagues[leagueId];
    if (ov && ov.verified) return false;
    const lg = D.LEAGUES && D.LEAGUES[leagueId];
    if (lg && typeof lg.name === "string" && lg.name.toLowerCase().includes("draft")) {
      const teams = getCompetitionTeams(leagueId);
      if (teams.length > 0 && teams.every((x) => !x.team.statsEstimated && !x.team.againstEstimated)) {
        return false;
      }
      return true;
    }
    return ["eliteserien", "allsvenskan", "superliga", "swiss", "superlig", "proleague", "ligaportugal", "saudi", "brazil_serie_a"].includes(leagueId);
  }

  function matchDateFilter(fx, filterVal, nowMs = Date.now()) {
    if (!filterVal || filterVal === "all") return true;
    if (filterVal === "today") return fx.dateGroup === getIctDateString(nowMs);
    if (filterVal === "48h") {
      const kMs = fx.kickoffISO ? new Date(fx.kickoffISO).getTime() : NaN;
      return Number.isFinite(kMs) && kMs >= nowMs - 120 * 60 * 1000 && kMs <= nowMs + 48 * 3600 * 1000;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(filterVal)) {
      return fx.dateGroup === filterVal || Boolean(fx.kickoffISO && fx.kickoffISO.slice(0, 10) === filterVal);
    }
    return fx.dateGroup === filterVal;
  }

  function getFixtureDateCounts(nowMs = Date.now()) {
    const activeFixtures = getActiveFixturesWindow(nowMs);
    const counts = new Map();
    activeFixtures.forEach((f) => {
      const key = f.kickoffISO && /^\d{4}-\d{2}-\d{2}/.test(f.kickoffISO) ? f.kickoffISO.slice(0, 10) : f.dateGroup;
      if (!key) return;
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return counts;
  }

  function renderDateSlicerPills() {
    const nowMs = Date.now();
    const todayStr = getIctDateString(nowMs);
    const todayShort = todayStr.slice(5, 10).split("-").reverse().join("/");

    if (els.dateSlicer) {
      const scopeDefs = [
        { key: "all", label: "All" },
        { key: "today", label: `Today (${todayShort})` },
        { key: "48h", label: "48h" },
      ];
      els.dateSlicer.innerHTML = scopeDefs
        .map(
          (item) => `<button class="pill-btn${activeDateFilter === item.key ? " active" : ""}" data-date="${escapeHtml(item.key)}" type="button">${escapeHtml(item.label)}</button>`
        )
        .join("");
    }

    const isSpecific = /^\d{4}-\d{2}-\d{2}$/.test(activeDateFilter);
    if (els.datePickerBtn) {
      els.datePickerBtn.classList.toggle("active", isSpecific);
    }
    if (els.datePickerLabel) {
      els.datePickerLabel.textContent = isSpecific ? formatDateGroupLabel(activeDateFilter) : "Calendar";
    }

    if (els.datePickerPopup && els.datePickerPopup.style.display !== "none") {
      renderCalendarGrid(nowMs);
    }
  }

  function renderCalendarGrid(nowMs = Date.now()) {
    if (!els.dpGrid || !els.dpMonthTitle) return;
    const monthNames = [ "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",
    ];
    els.dpMonthTitle.textContent = `${monthNames[dpCursorMonth]} ${dpCursorYear}`;

    const todayStr = getIctDateString(nowMs);
    const counts = getFixtureDateCounts(nowMs);

    const firstDay = new Date(Date.UTC(dpCursorYear, dpCursorMonth, 1));
    const startWeekday = firstDay.getUTCDay(); // 0=Sun
    const daysInMonth = new Date(Date.UTC(dpCursorYear, dpCursorMonth + 1, 0)).getUTCDate();
    const prevMonthDays = new Date(Date.UTC(dpCursorYear, dpCursorMonth, 0)).getUTCDate();

    const cells = [];
    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const pm = dpCursorMonth === 0 ? 11 : dpCursorMonth - 1;
      const py = dpCursorMonth === 0 ? dpCursorYear - 1 : dpCursorYear;
      const iso = `${py}-${String(pm + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, iso, outside: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${dpCursorYear}-${String(dpCursorMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, iso, outside: false });
    }
    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      const nm = dpCursorMonth === 11 ? 0 : dpCursorMonth + 1;
      const ny = dpCursorMonth === 11 ? dpCursorYear + 1 : dpCursorYear;
      const iso = `${ny}-${String(nm + 1).padStart(2, "0")}-${String(nextDay).padStart(2, "0")}`;
      cells.push({ day: nextDay, iso, outside: true });
      nextDay++;
    }

    els.dpGrid.innerHTML = cells
      .map((c) => {
        const cls = ["dp-day"];
        if (c.outside) cls.push("is-outside");
        if (c.iso === todayStr) cls.push("is-today");
        if (c.iso === activeDateFilter) cls.push("is-selected");
        const cnt = counts.get(c.iso) || 0;
        if (cnt > 0) cls.push("has-fixtures");
        const title = cnt > 0 ? `${c.iso} (${cnt} matches)` : c.iso;
        return `<button type="button" class="${cls.join(" ")}" data-iso="${c.iso}" title="${escapeHtml(title)}">${c.day}</button>`;
      })
      .join("");
  }

  function setDatePickerOpen(open) {
    if (!els.datePickerPopup || !els.datePickerBtn) return;
    if (open) {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(activeDateFilter);
      if (m) {
        dpCursorYear = Number(m[1]);
        dpCursorMonth = Number(m[2]) - 1;
      } else {
        const today = getIctDateString().split("-").map(Number);
        dpCursorYear = today[0];
        dpCursorMonth = today[1] - 1;
      }
      renderCalendarGrid();
      els.datePickerPopup.classList.remove("is-align-right");
      els.datePickerPopup.style.display = "block";
      if (window.innerWidth > 768) {
        const rect = els.datePickerPopup.getBoundingClientRect();
        if (rect.right > window.innerWidth - 12) {
          els.datePickerPopup.classList.add("is-align-right");
        }
      }
      if (els.datePickerBackdrop) els.datePickerBackdrop.classList.add("is-open");
      els.datePickerBtn.setAttribute("aria-expanded", "true");
    } else {
      els.datePickerPopup.style.display = "none";
      if (els.datePickerBackdrop) els.datePickerBackdrop.classList.remove("is-open");
      els.datePickerBtn.setAttribute("aria-expanded", "false");
    }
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

  function syncOddsFormatTag() {
    if (els.evOddsFormatTag) {
      els.evOddsFormatTag.textContent = `(${oddsFormatShortLabel()})`;
    }
  }

  function probPill(prob) {
    const pct = (prob * 100).toFixed(1) + "%";
    let cls = "prob-low";
    if (prob >= 0.58) cls = "prob-high";
    else if (prob >= 0.45) cls = "prob-mid";
    return `<span class="prob-pill ${cls}">${pct}</span>`;
  }

  function readState() {
    const hCorners = els.evLiveHomeCorners ? Math.max(0, Math.round(parseFloat(els.evLiveHomeCorners.value) || 0)) : 0;
    const aCorners = els.evLiveAwayCorners ? Math.max(0, Math.round(parseFloat(els.evLiveAwayCorners.value) || 0)) : 0;
    return {
      lgHomeAvg: parseFloat(els.lgHomeAvg.value) || 5.5,
      lgAwayAvg: parseFloat(els.lgAwayAvg.value) || 4.5,
      homeName: els.homeName.value.trim() || "Home",
      homeFor: parseFloat(els.homeFor.value) || 0,
      homeAgainst: parseFloat(els.homeAgainst.value) || 0,
      homeRecentFor: els.homeRecentFor && els.homeRecentFor.value.trim() !== "" ? parseFloat(els.homeRecentFor.value) : null,
      homeRecentAgainst: els.homeRecentAgainst && els.homeRecentAgainst.value.trim() !== "" ? parseFloat(els.homeRecentAgainst.value) : null,
      homeMod: parseFloat(els.homeMod.value) || 0,
      awayName: els.awayName.value.trim() || "Away",
      awayFor: parseFloat(els.awayFor.value) || 0,
      awayAgainst: parseFloat(els.awayAgainst.value) || 0,
      awayRecentFor: els.awayRecentFor && els.awayRecentFor.value.trim() !== "" ? parseFloat(els.awayRecentFor.value) : null,
      awayRecentAgainst: els.awayRecentAgainst && els.awayRecentAgainst.value.trim() !== "" ? parseFloat(els.awayRecentAgainst.value) : null,
      awayMod: parseFloat(els.awayMod.value) || 0,
      blendMode: els.blendMode.value,
      distMode: els.distMode.value,
      varMultiplier: parseFloat(els.varMultiplier.value) || 1.2,
      recentWeight: els.recentWeight ? Math.min(0.8, Math.max(0, parseFloat(els.recentWeight.value) || 0)) : 0.35,
      fhShare: Math.min(0.65, Math.max(0.3, (parseFloat(els.fhShare.value) || 46) / 100)),
      matchNote: els.matchNote.value.trim(),
      liveScope: evLiveScope === "fh" ? "fh" : "ft",
      liveMinute: els.evLiveMin ? Math.min(evLiveScope === "fh" ? 45 : 90, Math.max(0, parseFloat(els.evLiveMin.value) || 0)) : (evLiveScope === "fh" ? 25 : 55),
      liveHomeCorners: hCorners,
      liveAwayCorners: aCorners,
      liveHomeScore: els.evLiveHomeScore ? Math.max(0, Math.round(parseFloat(els.evLiveHomeScore.value) || 0)) : 0,
      liveAwayScore: els.evLiveAwayScore ? Math.max(0, Math.round(parseFloat(els.evLiveAwayScore.value) || 0)) : 0,
      liveHomeRedCards: els.evLiveHomeRC ? parseInt(els.evLiveHomeRC.value, 10) || 0 : 0,
      liveAwayRedCards: els.evLiveAwayRC ? parseInt(els.evLiveAwayRC.value, 10) || 0 : 0,
    };
  }

  function renderChart(totalPMF) {
    if (els.chartTitleText) {
      if (evCheckMode === "live") {
        els.chartTitleText.textContent = evLiveScope === "fh"
          ? "In-Play Projected 1H Corners Distribution (0–18+)"
          : "In-Play Projected FT Corners Distribution (0–18+)";
      } else if (els.evMarket && els.evMarket.value === "fh") {
        els.chartTitleText.textContent = "1H Total Corners Distribution (0–18+)";
      } else {
        els.chartTitleText.textContent = "FT Total Corners Distribution (0–18+)";
      }
    }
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

    const evLineVal = els.evLine ? parseFloat(els.evLine.value) : NaN;
    const evSideVal = els.evSide && els.evSide.value === "under" ? "under" : "over";
    const hasLine = Number.isFinite(evLineVal) && evLineVal >= 0 && evLineVal <= maxDisplay;
    const isWholeLine = hasLine && Math.abs(evLineVal - Math.round(evLineVal)) < 1e-9;
    const svgBars = bars
      .map((b, i) => {
        const x = padL + i * (barW + barGap);
        const h = (b.p / maxP) * chartH;
        const y = padT + chartH - h;
        const pct = (b.p * 100).toFixed(1);
        const isPeak = b.p === maxP;
        let fill = isPeak ? "#fafafa" : "#52525b";
        if (hasLine) {
          const isPushBar = isWholeLine && i === Math.round(evLineVal) && i < maxDisplay;
          const isWinBar = !isPushBar && (evSideVal === "over" ? (i > evLineVal || (i === maxDisplay && maxDisplay > evLineVal)) : (i < evLineVal));
          fill = isPushBar ? "#fbbf24" : isWinBar ? (isPeak ? "#34d399" : "#10b981") : (isPeak ? "#fb7185" : "#52525b");
        }
        return `
          <g>
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="2" fill="${fill}">
              <title>${b.label} corners: ${pct}%</title>
            </rect>
            ${b.p >= 0.03 ? `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" fill="${isPeak ? "#fafafa" : "#a1a1aa"}" font-size="9" font-weight="${isPeak ? "700" : "500"}">${pct}%</text>` : ""}
            <text x="${(x + barW / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#a1a1aa" font-size="10">${b.label}</text>
          </g> `;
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
      </svg> `;
  }

  function syncActiveTabFromMarket() {
    if (evCheckMode === "live") {
      activeTab = "live";
    } else {
      const mkt = els.evMarket ? els.evMarket.value : "ft";
      activeTab = mkt === "fh" ? "fh" : "ft";
    }
  }

  function renderMarketTable(computed) {
    const { totalPMF, fhTotalPMF, liveInfo, liveTotalPMF } = computed;
    syncActiveTabFromMarket();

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
            </tr> `;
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
        </table> `;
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
            </tr> `;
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
        </table> `;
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

      const rows = lines
        .map((line) => {
          const { pOver, pPush, pUnder } = M.lineProbabilities(liveTotalPMF, line);
          const adjOver = pOver / (1 - pPush || 1);
          const adjUnder = pUnder / (1 - pPush || 1);
          const needOver = Math.floor(line - c) + 1;
          return `
            <tr class="clickable-market-row" data-market="live" data-line="${line.toFixed(1)}" data-side="${pOver >= pUnder ? "over" : "under"}" title="Click to load In-Play ${line.toFixed(1)} into Bet Value Check">
              <td><strong>${line.toFixed(1)}</strong> <span class="hint">(need +${needOver})</span></td>
              <td>${probPill(pOver)}</td>
              <td>${formatOdds(adjOver)}</td>
              <td>${pPush > 0.001 ? (pPush * 100).toFixed(1) + "%" : "-"}</td>
              <td>${probPill(pUnder)}</td>
              <td>${formatOdds(adjUnder)}</td>
            </tr> `;
        })
        .join("");

      els.tabContent.innerHTML = `
        <table class="data-table">
          <thead>
            <tr>
              <th>Line (${evLiveScope === "fh" ? "1H In-Play" : "FT In-Play"})</th>
              <th>Over Prob</th>
              <th>Fair Odds Over</th>
              <th>Push</th>
              <th>Under Prob</th>
              <th>Fair Odds Under</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table> `;
    }
  }

  function syncEvMarketPillsUI() {
    if (!els.evMarket || !els.evMarketPills) return;
    const cur = els.evMarket.value || "ft";
    els.evMarketPills.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mkt === cur);
    });
  }

  function syncEvSidePillsUI() {
    if (!els.evSide || !els.evSidePills) return;
    const cur = els.evSide.value === "under" ? "under" : "over";
    els.evSide.value = cur;
    els.evSidePills.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.side === cur);
    });
  }

  function syncEvModeUI() {
    const isLive = evCheckMode === "live";
    const evCard = document.querySelector(".ev-card");
    if (evCard) evCard.classList.toggle("is-live-mode", isLive);
    document.querySelectorAll(".ev-mode-switch .pill-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.evmode === evCheckMode);
    });
    if (els.evInlineLiveBox) els.evInlineLiveBox.style.display = isLive ? "" : "none";
    if (els.evLiveScopeSwitch) {
      els.evLiveScopeSwitch.querySelectorAll(".pill-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.livescope === evLiveScope);
      });
    }
    if (els.evLiveMinLabel) {
      els.evLiveMinLabel.textContent = evLiveScope === "fh" ? "Minute (0–45')" : "Minute (0–90')";
    }
    if (els.evLiveMin) {
      els.evLiveMin.max = evLiveScope === "fh" ? "45" : "90";
      const curMin = parseFloat(els.evLiveMin.value) || 0;
      if (evLiveScope === "fh" && curMin > 45) els.evLiveMin.value = "40";
    }
    if (els.evInlinePresets) {
      const presets = evLiveScope === "fh"
        ? [{ m: 15, label: "15'" }, { m: 25, label: "25'" }, { m: 35, label: "35'" }, { m: 40, label: "40'" }]
        : [{ m: 45, label: "HT 45'" }, { m: 55, label: "55'" }, { m: 65, label: "65'" }, { m: 75, label: "75'" }];
      els.evInlinePresets.innerHTML = presets
        .map((p) => `<button class="pill-btn ev-min-chip" data-evmin="${p.m}" type="button">${p.label}</button>`)
        .join("");
    }
    if (els.evModeHint) {
      els.evModeHint.textContent = isLive
        ? (evLiveScope === "fh" ? "In-Play · 1H projected corners" : "In-Play · FT projected corners")
        : "Pre-Match baseline · FT & 1H";
    }
    syncEvMarketPillsUI();
    syncEvSidePillsUI();
  }

  function syncEvMarketOptions() {
    if (!els.evMarket) return;
    const isLive = evCheckMode === "live";
    const allowed = isLive ? ["live"] : ["ft", "fh"];
    const labels = {
      ft: "FT",
      fh: "1H",
      live: "In-Play",
    };
    const prev = els.evMarket.value;
    const nextVal = allowed.includes(prev) ? prev : allowed[0];
    els.evMarket.value = nextVal;
    if (els.evMarketPills) {
      els.evMarketPills.innerHTML = allowed
        .map((v) => `<button type="button" class="seg-btn${v === nextVal ? " active" : ""}" data-mkt="${v}">${labels[v]}</button>`)
        .join("");
    }
  }

  function resetLiveInputsToZero() {
    if (els.evLiveMin) els.evLiveMin.value = "0";
    if (els.evLiveHomeScore) els.evLiveHomeScore.value = "0";
    if (els.evLiveAwayScore) els.evLiveAwayScore.value = "0";
    if (els.evLiveHomeCorners) els.evLiveHomeCorners.value = "0";
    if (els.evLiveAwayCorners) els.evLiveAwayCorners.value = "0";
    if (els.evLiveHomeRC) els.evLiveHomeRC.value = "0";
    if (els.evLiveAwayRC) els.evLiveAwayRC.value = "0";
  }

  function setEvMode(mode, adjustMarket = true) {
    const nextMode = mode === "live" ? "live" : "pre";
    const changed = evCheckMode !== nextMode;
    evCheckMode = nextMode;
    try {
      localStorage.setItem(EV_MODE_KEY, evCheckMode);
    } catch {}

    syncEvMarketOptions();

    if (changed && evCheckMode === "live") {
      resetLiveInputsToZero();
    }

    if (adjustMarket && els.evMarket) {
      const defFtLine = activeScanLine.toFixed(1);
      if (evCheckMode === "live") {
        els.evMarket.value = "live";
        els.evLine.value = evLiveScope === "fh" ? "4.5" : defFtLine;
      } else {
        els.evLine.value = els.evMarket.value === "fh" ? "4.5" : defFtLine;
      }
    }
    syncEvModeUI();
  }

  function updateEV() {
    if (!lastComputed) return null;

    const market = evCheckMode === "live" ? "live" : ((els.evMarket && els.evMarket.value) || "ft");
    const side = (els.evSide && els.evSide.value) || "over";
    const line = parseFloat(els.evLine.value);
    const format = (els.oddsFormat && els.oddsFormat.value) || "hk";
    syncOddsFormatTag();
    const rawOdds = parseFloat(els.evOdds.value);
    const bankroll = parseFloat(els.bankroll.value) || 0;

    syncActiveTabFromMarket();

    let pmf = lastComputed.totalPMF;
    if (evCheckMode === "live") {
      pmf = lastComputed.liveTotalPMF;
    } else if (market === "fh") {
      pmf = lastComputed.fhTotalPMF;
    }

    if (els.evInlineStateBadge && lastComputed.liveInfo) {
      const li = lastComputed.liveInfo;
      const tempoTxt = li.minute >= 10 && Number.isFinite(li.bayesianTempoMult) ? ` · Tempo ${li.bayesianTempoMult.toFixed(2)}×` : "";
      els.evInlineStateBadge.textContent = `${li.minute}' · ${li.currentCorners}c (+${li.remTotalLambda.toFixed(1)})${tempoTxt} → Proj ${li.projFinalTotal.toFixed(1)}`;
    }

    if (!Number.isFinite(line) || line < 0) return null;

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

    const res = M.evaluateBet(pWin, pPush, decOdds);
    const modelPctNum = res.effectiveModelProb * 100;
    const modelPct = modelPctNum.toFixed(1);
    const impliedPct = (res.impliedProb * 100).toFixed(1);
    const evSign = res.evPercent >= 0 ? "+" : "";
    const edgeSign = res.edgePercent >= 0 ? "+" : "";

    const tierHtml =
      modelPctNum >= 70
        ? `<span class="ev-tier-badge ev-tier-hot">70%+ CORE</span>`
        : modelPctNum >= 58
        ? `<span class="ev-tier-badge ev-tier-ok">58%+ PICK</span>`
        : `<span class="ev-tier-badge ev-tier-pass">&lt;58% LEAN</span>`;

    els.evModelProb.innerHTML = `${modelPct}%${tierHtml}`;
    els.evModelSub.textContent = pPush > 0.001
      ? `Fair: ${formatOdds(res.effectiveModelProb)} · No-Loss ${((pWin + pPush) * 100).toFixed(1)}% (Push ${(pPush * 100).toFixed(1)}%)`
      : `Fair price: ${formatOdds(res.effectiveModelProb)}`;
    els.evImpliedProb.textContent = `${impliedPct}%`;
    els.evImpliedSub.textContent = `Decimal: ${res.decimalOdds.toFixed(2)}`;
    els.evValue.textContent = `${evSign}${res.evPercent.toFixed(1)}%`;
    els.evValueSub.textContent = `${edgeSign}${res.edgePercent.toFixed(1)}% win edge`;

    const stakeAmt = Math.max(0, bankroll);
    const expProfit = stakeAmt * (res.evPercent / 100);
    const profitSign = expProfit >= 0 ? "+" : "";
    els.evStake.textContent = `${profitSign}${expProfit.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
    els.evStakeSub.textContent = `Stake: ${stakeAmt.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

    if (res.evPercent > 2) {
      els.evVerdict.className = "ev-verdict verdict-pos";
      els.evVerdict.textContent = `GOOD VALUE — Win chance (${modelPct}%) beats break-even (${impliedPct}%). Bet ${stakeAmt.toLocaleString("en-US")} for ${profitSign}${expProfit.toFixed(0)} expected return.`;
    } else if (res.evPercent >= -2) {
      els.evVerdict.className = "ev-verdict verdict-neutral";
      els.evVerdict.textContent = `FAIR PRICE — Win chance (${modelPct}%) is close to break-even (${impliedPct}%). Wait for a better price or line.`;
    } else {
      els.evVerdict.className = "ev-verdict verdict-neg";
      els.evVerdict.textContent = `NOT WORTH IT — Win chance (${modelPct}%) is below break-even (${impliedPct}%). Skip this bet.`;
    }

    return { market, side, line, decOdds, res };
  }

  function getChartPmfFromBetValue(computed) {
    if (!computed) return [];
    if (evCheckMode === "live") return computed.liveTotalPMF;
    const mkt = els.evMarket ? els.evMarket.value : "ft";
    return mkt === "fh" ? computed.fhTotalPMF : computed.totalPMF;
  }

  function recalculate() {
    const state = readState();
    els.homeModLabel.textContent = `${state.homeMod >= 0 ? "+" : ""}${state.homeMod}%`;
    els.awayModLabel.textContent = `${state.awayMod >= 0 ? "+" : ""}${state.awayMod}%`;
    els.dispField.style.opacity = state.distMode === "negbin" ? "1" : "0.45";
    els.varMultiplier.disabled = state.distMode !== "negbin";

    const expected = M.estimateExpectedCorners(state);
    const totalPMF = M.getTotalPMF(expected.homeLambda, expected.awayLambda, state.distMode, state.varMultiplier);
    const fhTotalPMF = M.getTotalPMF(
      expected.homeLambda * state.fhShare,
      expected.awayLambda * state.fhShare,
      state.distMode,
      state.varMultiplier
    );

    const liveInfo = M.estimateInPlayCorners({
      homeLambda: expected.homeLambda,
      awayLambda: expected.awayLambda,
      fhShare: state.fhShare,
      scope: state.liveScope,
      minute: state.liveMinute,
      homeCorners: state.liveHomeCorners,
      awayCorners: state.liveAwayCorners,
      homeScore: state.liveHomeScore,
      awayScore: state.liveAwayScore,
      homeRedCards: state.liveHomeRedCards,
      awayRedCards: state.liveAwayRedCards,
    });
    const liveRemTotalPMF = M.getTotalPMF(liveInfo.remHomeLambda, liveInfo.remAwayLambda, state.distMode, state.varMultiplier);
    const liveTotalPMF = M.shiftPMF(liveRemTotalPMF, liveInfo.currentCorners);

    const range = M.centralRange(totalPMF);
    const fairInfo = M.fairHalfLine(totalPMF);

    els.kpiHomeLabel.textContent = `${state.homeName} Exp.`;
    els.kpiHomeVal.textContent = expected.homeLambda.toFixed(2);
    els.kpiAwayLabel.textContent = `${state.awayName} Exp.`;
    els.kpiAwayVal.textContent = expected.awayLambda.toFixed(2);
    els.kpiTotalVal.textContent = expected.totalLambda.toFixed(2);
    els.kpiModeRange.textContent = `Fair Line: ${fairInfo.line.toFixed(1)} · IQR: ${range.q25}–${range.q75}`;

    if (els.ambTeams) {
      els.ambTeams.textContent = `${state.homeName} vs ${state.awayName}`;
    }
    if (els.ambMeta) {
      const firstNote = state.matchNote ? state.matchNote.split("|")[0].trim() : "";
      const presetText =
        els.leaguePreset && els.leaguePreset.selectedOptions[0]
          ? els.leaguePreset.selectedOptions[0].textContent.replace(/\s*\((?:Draft\s*)?Avg.*\)/, "").trim()
          : "";
      els.ambMeta.textContent = firstNote || `${presetText} · Total λ ${expected.totalLambda.toFixed(2)}`;
    }

    lastComputed = {
      state,
      expected,
      totalPMF,
      fhTotalPMF,
      liveInfo,
      liveTotalPMF,
    };
    try {
      renderChart(getChartPmfFromBetValue(lastComputed));
    } catch (err) {
      if (els.distChart) els.distChart.innerHTML = `<div class="hint" style="padding:12px;">Chart render fallback: ${escapeHtml(err && err.message ? err.message : "error")}</div>`;
    }
    try {
      renderMarketTable(lastComputed);
    } catch (err) {
      if (els.tabContent) els.tabContent.innerHTML = `<div class="hint" style="padding:12px;">Market table fallback: ${escapeHtml(err && err.message ? err.message : "error")}</div>`;
    }
    try {
      updateEV();
    } catch (err) {
      if (els.evVerdict) {
        els.evVerdict.className = "ev-verdict verdict-neg";
        els.evVerdict.textContent = "EV check fallback: check odds or line inputs.";
      }
    }
  }

  // --- Database & Domestic Cup Fallback Lookup (with Fuzzy API Team Matching + Local Overrides) ---
  const TEAM_ALIASES = { "man city": "manchester city", "man united": "manchester united", "man utd": "manchester united", "spurs": "tottenham hotspur", "tottenham": "tottenham hotspur", "wolves": "wolverhampton wanderers", "brighton": "brighton hove albion", "brighton hove": "brighton hove albion", "newcastle": "newcastle united", "nottingham": "nottingham forest", "nottm forest": "nottingham forest", "bournemouth": "afc bournemouth", "west ham": "west ham united", "leeds": "leeds united", "ipswich": "ipswich town", "coventry": "coventry city", "hull": "hull city", "bayern": "bayern munchen", "bayern munich": "bayern munchen", "leverkusen": "bayer 04 leverkusen", "bayer leverkusen": "bayer 04 leverkusen", "dortmund": "borussia dortmund", "gladbach": "borussia monchengladbach", "mgladbach": "borussia monchengladbach", "frankfurt": "eintracht frankfurt", "stuttgart": "vfb stuttgart", "leipzig": "rb leipzig", "freiburg": "sc freiburg", "mainz": "fsv mainz 05", "koln": "fc koln", "cologne": "fc koln", "bremen": "sv werder bremen", "werder": "sv werder bremen", "union berlin": "fc union berlin", "inter": "inter milan", "internazionale": "inter milan", "milan": "ac milan", "roma": "as roma", "psg": "paris saint germain", "paris sg": "paris saint germain", "marseille": "olympique de marseille", "lyon": "olympique lyonnais", "lille": "losc lille", "monaco": "as monaco", "rennes": "stade rennais", "brest": "stade brestois 29", "atletico": "atletico madrid", "atleti": "atletico madrid", "athletic": "athletic bilbao", "athletic club": "athletic bilbao", "betis": "real betis", "sociedad": "real sociedad", "celta": "celta vigo", "alaves": "deportivo alaves", "ajax": "afc ajax", "psv": "psv eindhoven", "benfica": "sl benfica", "porto": "fc porto", "sporting": "sporting cp", "braga": "sc braga", "ws wanderers": "western sydney wanderers", "wsw": "western sydney wanderers", "western sydney": "western sydney wanderers", "central coast": "central coast mariners", "cc mariners": "central coast mariners", "mariners": "central coast mariners", "melbourne vic": "melbourne victory", "victory": "melbourne victory", "wellington": "wellington phoenix", "phoenix": "wellington phoenix", "nix": "wellington phoenix", "adelaide": "adelaide united", "adelaide utd": "adelaide united", "brisbane": "brisbane roar", "roar": "brisbane roar", "perth": "perth glory", "glory": "perth glory", "jets": "newcastle jets",
  };

  function normTeamLookup(name) {
    const clean = String(name || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\b(fc|sc|cf|ac|as|ssc|rc|sv|vfb|fsv|1\.|afc|sk|fk|bk|if|kv|vv|cd|ud|sd|rcd)\b/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .replace(/\s+/g, " ");
    return TEAM_ALIASES[clean] || clean;
  }

  function matchTeamInList(teams, teamName) {
    if (!Array.isArray(teams) || !teamName) return null;
    const exact = teams.find((t) => t.name === teamName);
    if (exact) return exact;
    const target = normTeamLookup(teamName);
    if (!target) return null;
    const normHit = teams.find((t) => normTeamLookup(t.name) === target);
    if (normHit) return normHit;
    return teams.find((t) => {
      const k = normTeamLookup(t.name);
      return k.length >= 4 && target.length >= 4 && (k.includes(target) || target.includes(k));
    }) || null;
  }

  function findTeamRecord(leagueId, teamName) {
    const lg = getEffectiveLeague(leagueId);
    if (lg && Array.isArray(lg.teams)) {
      const hit = matchTeamInList(lg.teams, teamName);
      if (hit) return { league: lg, sourceLeagueId: lg.id, team: applyTeamOverride(lg.id, hit), isCrossCompFallback: false };
    }
    if (lg && Array.isArray(lg.parentLeagues)) {
      for (const pid of lg.parentLeagues) {
        const plg = getEffectiveLeague(pid);
        const hit = plg ? matchTeamInList(plg.teams, teamName) : null;
        if (hit) return { league: plg, sourceLeagueId: plg.id, team: applyTeamOverride(plg.id, hit), isCrossCompFallback: true };
      }
    }
    for (const key of Object.keys(D.LEAGUES)) {
      const cand = getEffectiveLeague(key);
      const hit = cand ? matchTeamInList(cand.teams, teamName) : null;
      if (hit) return { league: cand, sourceLeagueId: cand.id, team: applyTeamOverride(cand.id, hit), isCrossCompFallback: key !== leagueId };
    }
    if (lg && teamName) {
      const nk = normTeamLookup(teamName);
      const tCal = (!autoTuneFromPast) ? null : (pastCalibrationState.teams[`${lg.id}::${nk}`] || pastCalibrationState.teams[nk]);
      const fT = tCal ? tCal.factor : 1.0;
      const avg = Number(((((lg.lgHomeAvg || 5.3) + (lg.lgAwayAvg || 4.4)) / 2) * fT).toFixed(2));
      return {
        league: lg,
        sourceLeagueId: lg.id,
        team: { name: teamName, forAvg: avg, againstAvg: avg, statsEstimated: true },
        isCrossCompFallback: false,
      };
    }
    return null;
  }

  function populateTeamDropdowns() {
    const prevH = els.homeTeamSelect ? els.homeTeamSelect.value : "";
    const prevA = els.awayTeamSelect ? els.awayTeamSelect.value : "";
    let html = `<option value="">-- Custom / Pick from Database --</option>`;
    Object.keys(D.LEAGUES).forEach((lid) => {
      const lg = getEffectiveLeague(lid);
      if (!lg || !Array.isArray(lg.teams) || lg.teams.length === 0) return;
      const sorted = lg.teams.map((t) => applyTeamOverride(lid, t)).sort((a, b) => a.name.localeCompare(b.name));
      const meta = LEAGUE_META_DISPLAY[lg.id];
      const labelName = meta ? `${meta.country} ${meta.label}` : lg.name;
      html += `<optgroup label="${escapeHtml(labelName)}">`;
      sorted.forEach((t) => {
        const val = `${lg.id}::${t.name}`;
        const hF = t.homeFor !== undefined ? t.homeFor : t.forAvg;
        const aF = t.awayFor !== undefined ? t.awayFor : t.forAvg;
        html += `<option value="${escapeHtml(val)}">${escapeHtml(t.name)} (H ${Number(hF).toFixed(2)} / A ${Number(aF).toFixed(2)})</option>`;
      });
      html += `</optgroup>`;
    });
    els.homeTeamSelect.innerHTML = html;
    els.awayTeamSelect.innerHTML = html;
    if (prevH && els.homeTeamSelect.querySelector(`option[value="${CSS.escape(prevH)}"]`)) els.homeTeamSelect.value = prevH;
    if (prevA && els.awayTeamSelect.querySelector(`option[value="${CSS.escape(prevA)}"]`)) els.awayTeamSelect.value = prevA;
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
      els.homeFor.value = Number(useFor).toFixed(2);
      els.homeAgainst.value = Number(useAgn).toFixed(2);
      if (els.homeRecentFor) els.homeRecentFor.value = team.recentFor !== undefined && team.recentFor !== null ? Number(team.recentFor).toFixed(2) : "";
      if (els.homeRecentAgainst) els.homeRecentAgainst.value = team.recentAgainst !== undefined && team.recentAgainst !== null ? Number(team.recentAgainst).toFixed(2) : "";
      els.homeMod.value = 0;
    } else {
      els.awayName.value = team.name;
      els.awayFor.value = Number(useFor).toFixed(2);
      els.awayAgainst.value = Number(useAgn).toFixed(2);
      if (els.awayRecentFor) els.awayRecentFor.value = team.recentFor !== undefined && team.recentFor !== null ? Number(team.recentFor).toFixed(2) : "";
      if (els.awayRecentAgainst) els.awayRecentAgainst.value = team.recentAgainst !== undefined && team.recentAgainst !== null ? Number(team.recentAgainst).toFixed(2) : "";
      els.awayMod.value = 0;
    }

    if (els.leaguePreset.value !== league.id && side === "home") {
      els.leaguePreset.value = league.id;
      els.lgHomeAvg.value = league.lgHomeAvg;
      els.lgAwayAvg.value = league.lgAwayAvg;
    }

    activeFixtureId = "";
    resetBetValueCheckForMatch("over", activeScanLine.toFixed(1));
    recalculate();
    renderFixtures();
  }

  function evaluateFixtureSignal(totPMF, refLine = activeScanLine) {
    const lineNum = Number(refLine) || 9.5;
    const probs = M.lineProbabilities(totPMF, lineNum);
    const side = probs.pOver >= probs.pUnder ? "over" : "under";
    const pWin = Math.max(probs.pOver, probs.pUnder);
    const pPush = probs.pPush || 0;
    const pNoLoss = pWin + pPush;
    const effProb = pPush > 0.001 && (1 - pPush) > 0 ? pWin / (1 - pPush) : pWin;
    const isPick = effProb >= 0.58;

    return {
      isPick,
      isStrong: effProb >= 0.62,
      isHot70: effProb >= 0.70,
      side,
      line: lineNum,
      prob: effProb,
      pWin,
      pPush,
      pNoLoss,
      minOdds: isPick ? 1 / effProb : null,
      pLineOver: probs.pOver,
      pLineUnder: probs.pUnder,
    };
  }

  function computeFixtureRow(fx, state, refLine = activeScanLine) {
    const lg = getEffectiveLeague(fx.league);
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
      homeRecentFor: hTeam.recentFor,
      homeRecentAgainst: hTeam.recentAgainst,
      awayFor: aTeam.awayFor !== undefined ? aTeam.awayFor : aTeam.forAvg,
      awayAgainst: aTeam.awayAgainst !== undefined ? aTeam.awayAgainst : aTeam.againstAvg,
      awayRecentFor: aTeam.recentFor,
      awayRecentAgainst: aTeam.recentAgainst,
      recentWeight: state.recentWeight,
      homeMod: 0,
      awayMod: 0,
      blendMode: state.blendMode,
    });
    const totPMF = M.getTotalPMF(est.homeLambda, est.awayLambda, state.distMode, state.varMultiplier);
    const signal = evaluateFixtureSignal(totPMF, refLine);
    const fairInfo = M.fairHalfLine(totPMF);

    return {
      fx,
      lg,
      homeLambda: est.homeLambda,
      awayLambda: est.awayLambda,
      totalLambda: est.totalLambda,
      fairLine: fairInfo.line,
      signal,
      homeEstimated: Boolean(hTeam.statsEstimated || hTeam.againstEstimated || hRec.isCrossCompFallback),
      awayEstimated: Boolean(aTeam.statsEstimated || aTeam.againstEstimated || aRec.isCrossCompFallback),
    };
  }

  function renderSignalBadge(signal) {
    if (!signal) {
      return `<span class="pick-pass">-</span>`;
    }
    const dir = signal.side === "over" ? "OVER" : "UNDER";
    const lineTxt = Number(signal.line || activeScanLine).toFixed(1);
    const pct = ((signal.prob || 0.5) * 100).toFixed(1) + "%";
    const nlHtml = signal.pPush > 0.001
      ? `<span class="push-nl-tag" title="No-Loss (Win + Push @ ${lineTxt}): ${(signal.pNoLoss * 100).toFixed(1)}% | Push: ${(signal.pPush * 100).toFixed(1)}%">NL ${(signal.pNoLoss * 100).toFixed(0)}%</span>`
      : "";
    if (!signal.isPick) {
      const subCls = signal.side === "over" ? "pick-sub58-over" : "pick-sub58-under";
      return `
        <span class="pick-badge pick-sub58 ${subCls}" title="Model lean (${dir} ${lineTxt} @ ${pct} — below 58% actionable pick threshold)">
          <span class="lean-prefix">Lean</span>
          <span>${dir} ${lineTxt} &middot; ${pct}</span>
          ${nlHtml}
        </span> `;
    }
    const minOdds = formatOdds(signal.prob);
    const cls =
      signal.side === "over"
        ? signal.isStrong
          ? "pick-over-strong"
          : "pick-over-lean"
        : signal.isStrong
        ? "pick-under-strong"
        : "pick-under-lean";
    const hotCls = signal.isHot70 ? " pick-hot70" : "";
    const hotDot = signal.isHot70 ? `<span class="hot70-dot" title="High confidence ≥70%"></span>` : "";
    return `
      <span class="pick-badge ${cls}${hotCls}">
        <span>${dir} ${lineTxt} · ${pct}${hotDot}</span>
        ${nlHtml}
        <span class="pick-odds">(&ge;${minOdds})</span>
      </span> `;
  }

  function resetBetValueCheckForMatch(defaultSide = "over", defaultLine = activeScanLine.toFixed(1)) {
    evLiveScope = "ft";
    setEvMode("pre", false);
    if (els.evMarket) {
      syncEvMarketOptions();
      els.evMarket.value = "ft";
    }
    if (els.evSide) els.evSide.value = defaultSide || "over";
    if (els.evLine) els.evLine.value = defaultLine || activeScanLine.toFixed(1);
    if (els.evOdds) els.evOdds.value = "0.90";
    resetLiveInputsToZero();
    syncEvModeUI();
    const loadedBadge = document.getElementById("evLoadedBadge");
    if (loadedBadge) {
      loadedBadge.textContent = "";
      loadedBadge.style.display = "none";
    }
  }

  function pickInitialFixture() {
    const active = getActiveFixturesWindow();
    if (active.length === 0) return null;
    const sorted = [...active].sort((a, b) => String(a.kickoffISO || "").localeCompare(String(b.kickoffISO || "")));
    return sorted[0];
  }

  function loadFixture(fixtureId, syncPick = false) {
    const fx =
      (fixtureId && D.UPCOMING_FIXTURES.find((f) => f.id === fixtureId)) ||
      pickInitialFixture() ||
      D.UPCOMING_FIXTURES[0];
    if (!fx) {
      recalculate();
      renderFixtures();
      return;
    }
    activeFixtureId = fx.id;

    const lg = getEffectiveLeague(fx.league);
    const hRec = findTeamRecord(fx.league, fx.home);
    const aRec = findTeamRecord(fx.league, fx.away);
    if (!lg || !hRec || !aRec) return;

    const hTeam = hRec.team;
    const aTeam = aRec.team;
    const hFor = hTeam.homeFor !== undefined ? hTeam.homeFor : hTeam.forAvg;
    const hAgn = hTeam.homeAgainst !== undefined ? hTeam.homeAgainst : hTeam.againstAvg;
    const aFor = aTeam.awayFor !== undefined ? aTeam.awayFor : aTeam.forAvg;
    const aAgn = aTeam.awayAgainst !== undefined ? aTeam.awayAgainst : aTeam.againstAvg;

    if (els.leaguePreset.querySelector(`option[value="${CSS.escape(lg.id)}"]`)) {
      els.leaguePreset.value = lg.id;
    } else {
      els.leaguePreset.value = "custom";
    }
    els.lgHomeAvg.value = lg.lgHomeAvg;
    els.lgAwayAvg.value = lg.lgAwayAvg;
    els.homeName.value = hTeam.name;
    els.homeFor.value = Number(hFor).toFixed(2);
    els.homeAgainst.value = Number(hAgn).toFixed(2);
    if (els.homeRecentFor) els.homeRecentFor.value = hTeam.recentFor !== undefined && hTeam.recentFor !== null ? Number(hTeam.recentFor).toFixed(2) : "";
    if (els.homeRecentAgainst) els.homeRecentAgainst.value = hTeam.recentAgainst !== undefined && hTeam.recentAgainst !== null ? Number(hTeam.recentAgainst).toFixed(2) : "";
    els.homeMod.value = 0;

    els.awayName.value = aTeam.name;
    els.awayFor.value = Number(aFor).toFixed(2);
    els.awayAgainst.value = Number(aAgn).toFixed(2);
    if (els.awayRecentFor) els.awayRecentFor.value = aTeam.recentFor !== undefined && aTeam.recentFor !== null ? Number(aTeam.recentFor).toFixed(2) : "";
    if (els.awayRecentAgainst) els.awayRecentAgainst.value = aTeam.recentAgainst !== undefined && aTeam.recentAgainst !== null ? Number(aTeam.recentAgainst).toFixed(2) : "";
    els.awayMod.value = 0;

    const notes = [`${lg.name} • ${fx.thaiDate} ${fx.thaiTime} ICT`];
    if (isDraftLeague(fx.league)) {
      notes.push("Draft league: estimated stats (excluded from Signal 70)");
    } else if (hRec.isCrossCompFallback || aRec.isCrossCompFallback) {
      notes.push("Note: Domestic league averages used for cup matchup (*)");
    } else if (hTeam.statsEstimated || aTeam.statsEstimated) {
      notes.push("Note: Competition avg used where team splits unavailable");
    } else if (hTeam.againstEstimated || aTeam.againstEstimated) {
      notes.push("Note: Competition avg used for missing conceded splits");
    } else {
      notes.push("2026–27 venue splits");
    }
    els.matchNote.value = notes.join(" | ");

    const scanStr = activeScanLine.toFixed(1);
    if (syncPick) {
      const row = computeFixtureRow(fx, readState(), activeScanLine);
      const side = row && row.signal ? row.signal.side : "over";
      resetBetValueCheckForMatch(side, scanStr);
    } else {
      resetBetValueCheckForMatch("over", scanStr);
    }

    syncTeamDropdownSelection(hRec.sourceLeagueId, hTeam.name, aRec.sourceLeagueId, aTeam.name);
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
      !hidePass &&
      !hideEstimated;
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
      else if (qf === "hideest") active = hideEstimated;
      btn.classList.toggle("active", active);
    });
  }

  function saveCotwPrefs() {
    try {
      localStorage.setItem(COTW_KEY, JSON.stringify({ hidden: cotwHidden, tabMode: cotwTabMode }));
    } catch {}
  }

  function applyCotwLayout() {
    if (els.secConfidentWeek) els.secConfidentWeek.classList.toggle("is-collapsed", cotwHidden);
    if (els.cotwBody) els.cotwBody.style.display = cotwHidden ? "none" : "";
    if (els.cotwToggleHideBtn) els.cotwToggleHideBtn.textContent = cotwHidden ? "Show" : "Hide";
    if (els.cotwViewListBtn) els.cotwViewListBtn.classList.toggle("btn-toggle-active", !cotwTabMode);
    if (els.cotwViewTabBtn) els.cotwViewTabBtn.classList.toggle("btn-toggle-active", cotwTabMode);
  }

  function getTueCycleWindow(nowMs = Date.now()) {
    const ICT_OFFSET_MS = 7 * 3600 * 1000;
    const DAY_MS = 24 * 3600 * 1000;
    const ictNow = new Date(nowMs + ICT_OFFSET_MS);
    const dayOfWeek = ictNow.getUTCDay();
    const daysSinceTue = (dayOfWeek - 2 + 7) % 7;

    const startIctMidnightUtc = Date.UTC(
      ictNow.getUTCFullYear(),
      ictNow.getUTCMonth(),
      ictNow.getUTCDate() - daysSinceTue,
      0,
      0,
      0,
      0
    );
    const startMs = startIctMidnightUtc - ICT_OFFSET_MS;
    const endMs = startMs + 7 * DAY_MS - 1;

    const startLabel = new Date(startMs + ICT_OFFSET_MS).toISOString().slice(5, 10).split("-").reverse().join("/");
    const endLabel = new Date(endMs + ICT_OFFSET_MS).toISOString().slice(5, 10).split("-").reverse().join("/");
    return { startMs, endMs, label: `Tue–Tue (${startLabel}–${endLabel})` };
  }

  function renderConfidentOfWeek(state) {
    if (!els.cotwCards || !els.cotwCountBadge) return;
    const nowMs = Date.now();
    const cycle = getTueCycleWindow(nowMs);
    const hintEl = document.getElementById("signal70Hint");
    if (hintEl) {
      hintEl.textContent = `${cycle.label} · ≥70% @ ${activeScanLine.toFixed(1)} · verified stats (no *)`;
    }
    const picks = getActiveFixturesWindow(nowMs)
      .filter((fx) => {
        if (!fx.kickoffISO) return true;
        const kMs = new Date(fx.kickoffISO).getTime();
        if (!Number.isFinite(kMs)) return true;
        return kMs >= cycle.startMs && kMs <= cycle.endMs;
      })
      .map((fx) => computeFixtureRow(fx, state))
      .filter((r) => r && !r.homeEstimated && !r.awayEstimated && !isDraftLeague(r.fx.league) && r.signal && r.signal.isHot70)
      .sort((a, b) => b.signal.prob - a.signal.prob)
      .slice(0, 6);

    els.cotwCountBadge.innerHTML = `<strong>${picks.length}</strong> picks`;

    els.cotwCards.classList.toggle("is-focus-mode", Boolean(cotwTabMode));

    if (picks.length === 0) {
      els.cotwCards.innerHTML = `<div class="hint">No ≥70% verified (*) picks in current window.</div>`;
      return;
    }

    if (cotwFocusIdx >= picks.length || cotwFocusIdx < 0) {
      cotwFocusIdx = 0;
    }
    const visiblePicks = cotwTabMode ? [picks[cotwFocusIdx]] : picks;
    const focusNavHtml = (cotwTabMode && picks.length > 1)
      ? `<div class="cotw-focus-bar">
           <span>Focus Pick <strong>#${cotwFocusIdx + 1}</strong> of ${picks.length} (sorted by confidence)</span>
           <div class="cotw-focus-nav">
             <button type="button" class="btn btn-secondary btn-xs cotw-step-btn" data-cotw-step="-1" title="Previous Signal 70 pick" aria-label="Previous Signal 70 pick">&#9664;</button>
             <span class="cotw-step-ind">${cotwFocusIdx + 1} / ${picks.length}</span>
             <button type="button" class="btn btn-secondary btn-xs cotw-step-btn" data-cotw-step="1" title="Next Signal 70 pick" aria-label="Next Signal 70 pick">&#9654;</button>
           </div>
         </div>`
      : "";
    els.cotwCards.innerHTML = focusNavHtml + visiblePicks
      .map(({ fx, lg, totalLambda, signal }) => {
        const isOver = signal.side === "over";
        const dir = isOver ? "OVER" : "UNDER";
        const sideCardCls = isOver ? "cotw-card--over" : "cotw-card--under";
        const sidePickCls = isOver ? "cotw-pick cotw-pick--over" : "cotw-pick cotw-pick--under";
        const arrow = isOver ? "▲" : "▼";
        const pct = (signal.prob * 100).toFixed(1) + "%";
        return `
          <div class="cotw-card ${sideCardCls}" data-id="${escapeHtml(fx.id)}" data-side="${dir}">
            <div class="cotw-card-top">
              <span>${renderLeagueMiniFlag(fx.league, lg)} ${escapeHtml(fx.thaiDate)} <strong>${escapeHtml(fx.thaiTime)}</strong></span>
              <span>λ ${totalLambda.toFixed(2)}</span>
            </div>
            <div class="cotw-teams">${escapeHtml(fx.home)} vs ${escapeHtml(fx.away)}</div>
            <div class="cotw-foot">
              <span class="${sidePickCls}">🔥 ${arrow} ${dir} ${activeScanLine.toFixed(1)} · ${pct}</span>
              <span class="hint">Tap to analyze</span>
            </div>
          </div> `;
      })
      .join("");
  }

  function renderFixtures() {
    if (!els.fixturesBody) return;
    const state = readState();
    const nowMs = Date.now();
    const activeFixtures = getActiveFixturesWindow(nowMs);

    let rows = activeFixtures
      .filter((fx) => {
        if (excludedFixtureLeagues.has(fx.league)) return false;
        if (activeFixtureLeagues.size > 0 && !activeFixtureLeagues.has(fx.league)) return false;
        if (!matchDateFilter(fx, activeDateFilter, nowMs)) return false;
        if (activeTimeFilter !== "all") {
          const kickoffMs = fx.kickoffISO ? new Date(fx.kickoffISO).getTime() : NaN;
          if (activeTimeFilter === "live") {
            if (!Number.isFinite(kickoffMs)) return false;
            const liveEndMs = kickoffMs + 115 * 60 * 1000;
            if (!(nowMs >= kickoffMs && nowMs <= liveEndMs)) return false;
          } else if (activeTimeFilter === "incoming") {
            const window24hMs = 24 * 60 * 60 * 1000;
            if (!Number.isFinite(kickoffMs) || kickoffMs <= nowMs || kickoffMs > nowMs + window24hMs) return false;
          } else {
            const hour = parseInt(String(fx.thaiTime || "0").split(":")[0], 10);
            if (activeTimeFilter === "afternoon" && !(hour >= 12 && hour < 17)) return false;
            if (activeTimeFilter === "evening" && !(hour >= 17 && hour < 21)) return false;
            if (activeTimeFilter === "night" && !(hour >= 21 && hour <= 23)) return false;
            if (activeTimeFilter === "late" && !(hour >= 0 && hour < 6)) return false;
          }
        }
        return true;
      })
      .map((fx) => computeFixtureRow(fx, state))
      .filter(Boolean);

    if (hidePass) {
      rows = rows.filter((r) => r.signal && r.signal.isPick);
    }
    if (hideEstimated) {
      rows = rows.filter((r) => !r.homeEstimated && !r.awayEstimated);
    }
    if (activeSignalFilter === "picks") {
      rows = rows.filter((r) => r.signal.isPick);
    } else if (activeSignalFilter === "hot70") {
      rows = rows.filter((r) => r.signal.isHot70);
    } else if (activeSignalFilter === "over") {
      rows = rows.filter((r) => r.signal && r.signal.side === "over");
    } else if (activeSignalFilter === "under") {
      rows = rows.filter((r) => r.signal && r.signal.side === "under");
    }

    const dirSign = activeSortDir === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      if (activeSortBy === "time") {
        return dirSign * String(a.fx.kickoffISO || "").localeCompare(String(b.fx.kickoffISO || ""));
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
        return dirSign * (a.signal.pLineOver - b.signal.pLineOver);
      }
      if (activeSortBy === "fair") {
        const dFair = a.fairLine - b.fairLine;
        return dFair !== 0 ? dirSign * dFair : dirSign * (a.totalLambda - b.totalLambda);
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
        const dateChipLabel =
          activeDateFilter === "48h" ? "Next 48h" : formatDateGroupLabel(activeDateFilter);
        chips.push(`<span class="af-chip">Date: ${escapeHtml(dateChipLabel)}</span>`);
      }
      if (activeTimeFilter !== "all") {
        filterCount++;
        chips.push(`<span class="af-chip">Time: ${escapeHtml(activeTimeFilter)}</span>`);
      }
      if (activeSignalFilter !== "all") {
        filterCount++;
        chips.push(`<span class="af-chip">Signal: ${escapeHtml(activeSignalFilter)}</span>`);
      }
      if (hidePass) {
        filterCount++;
        chips.push(`<span class="af-chip">Hide Lean</span>`);
      }
      if (hideEstimated) {
        filterCount++;
        chips.push(`<span class="af-chip">Hide *</span>`);
      }
      els.toggleFiltersBtn.textContent = filterCount > 0 ? `Filters (${filterCount})` : "Filters";
      if (chips.length > 0) {
        els.activeFiltersBar.style.display = "";
        if (els.activeFiltersChips) {
          els.activeFiltersChips.innerHTML = `<span>Active:</span>` + chips.join("");
        }
      } else {
        els.activeFiltersBar.style.display = "none";
      }
    }
    renderDateSlicerPills();
    syncMobileQuickBar();
    renderConfidentOfWeek(state);

    const lineTag = activeScanLine.toFixed(1);
    if (els.thOverLineLabel) els.thOverLineLabel.textContent = `Over ${lineTag}`;
    if (els.thPickLineLabel) els.thPickLineLabel.textContent = `Pick @ ${lineTag} (Min Odds)`;
    if (els.filterLineLabel) els.filterLineLabel.textContent = `Filter @ ${lineTag}`;

    if (rows.length === 0) {
      els.fixturesBody.innerHTML = `<tr><td colspan="7" style="color:var(--muted); padding:16px;">No matching fixtures found</td></tr>`;
      if (els.fixturesCards) {
        els.fixturesCards.innerHTML = `<div style="color:var(--muted); padding:14px; text-align:center; font-size:0.8rem;">No matching fixtures found</div>`;
      }
      return;
    }

    const isMatchLiveNow = (fx) => {
      if (!fx.kickoffISO) return false;
      const kMs = new Date(fx.kickoffISO).getTime();
      return Number.isFinite(kMs) && nowMs >= kMs && nowMs <= kMs + 115 * 60 * 1000;
    };

    const renderMatchRow = ({ fx, lg, homeLambda, awayLambda, totalLambda, fairLine, signal, homeEstimated, awayEstimated }) => {
      const isActive = fx.id === activeFixtureId ? "fixture-active" : "";
      const isHot70Cls = signal && signal.isHot70 ? " fx-hot70" : "";
      const hMark = homeEstimated ? ` <span title="Using competition/parent league average for missing stats" style="color:var(--muted);">*</span>` : "";
      const aMark = awayEstimated ? ` <span title="Using competition/parent league average for missing stats" style="color:var(--muted);">*</span>` : "";
      const diff = (homeLambda || 0) - (awayLambda || 0);
      const isHomeFav = diff >= 1.5;
      const isAwayFav = diff <= -1.5;
      const hTag = isHomeFav ? `<span class="fav-tag" title="Corner favorite (+${diff.toFixed(2)} exp corners)">FAV</span>` : "";
      const aTag = isAwayFav ? `<span class="fav-tag" title="Corner favorite (+${(-diff).toFixed(2)} exp corners)">FAV</span>` : "";
      const livePill = isMatchLiveNow(fx) ? `<span class="fx-live-pill">● LIVE</span>` : "";
      const gap = fairLine - activeScanLine;
      const gapCls = gap >= 1.0 ? " fair-high" : gap <= -1.0 ? " fair-low" : "";
      return `
        <tr class="${isActive}${isHot70Cls}" data-fx-id="${escapeHtml(fx.id)}">
          <td>${escapeHtml(fx.thaiDate)} <strong>${escapeHtml(fx.thaiTime)}</strong>${renderLeagueMiniFlag(fx.league, lg)}${livePill}</td>
          <td><strong class="${isHomeFav ? "team-fav" : ""}">${escapeHtml(fx.home)}</strong>${hMark}${hTag}</td>
          <td><strong class="${isAwayFav ? "team-fav" : ""}">${escapeHtml(fx.away)}</strong>${aMark}${aTag}</td>
          <td><strong>${totalLambda.toFixed(2)}</strong></td>
          <td><span class="fair-line-pill${gapCls}" title="50/50 model line (vs ${lineTag} scan line)">${fairLine.toFixed(1)}</span></td>
          <td>${probPill(signal.pLineOver)}</td>
          <td>${renderSignalBadge(signal)}</td>
        </tr> `;
    };

    const renderMatchCard = ({ fx, lg, homeLambda, awayLambda, totalLambda, fairLine, signal, homeEstimated, awayEstimated }) => {
      const isActive = fx.id === activeFixtureId ? " fixture-active" : "";
      const isHot70Cls = signal && signal.isHot70 ? " fx-hot70" : "";
      const hMark = homeEstimated ? ` <span style="color:var(--muted);">*</span>` : "";
      const aMark = awayEstimated ? ` <span style="color:var(--muted);">*</span>` : "";
      const diff = (homeLambda || 0) - (awayLambda || 0);
      const isHomeFav = diff >= 1.5;
      const isAwayFav = diff <= -1.5;
      const hTag = isHomeFav ? `<span class="fav-tag">FAV</span>` : "";
      const aTag = isAwayFav ? `<span class="fav-tag">FAV</span>` : "";
      const lgIcon = renderLeagueMiniFlag(fx.league, lg);
      const livePill = isMatchLiveNow(fx) ? `<span class="fx-live-pill">● LIVE</span>` : "";
      const overPct = (signal.pLineOver * 100).toFixed(0) + "%";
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
              <span class="fx-metric-lam">&lambda; ${totalLambda.toFixed(2)} &middot; Fair ${fairLine.toFixed(1)}</span>
              <span class="fx-metric-sub">O${lineTag} ${overPct}</span>
            </div>
          </div>
        </div> `;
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
        if (!groups.has(key)) {
          const meta = LEAGUE_META_DISPLAY[key];
          groups.set(key, {
            lg: r.lg,
            leagueName: meta ? `${meta.country} ${meta.label}` : r.lg ? r.lg.name : key,
            items: [],
          });
        }
        groups.get(key).items.push(r);
      });

      const htmlParts = [];
      const cardParts = [];
      groups.forEach((grp, leagueId) => {
        const isCollapsed = collapsedLeagues.has(leagueId);
        const picksCount = grp.items.filter((i) => i.signal && i.signal.isPick).length;
        const chevron = isCollapsed ? "▸" : "▾";
        const flagIcon = renderLeagueMiniFlag(leagueId, grp.lg);
        htmlParts.push(`
          <tr class="league-group-row" data-group-league="${escapeHtml(leagueId)}">
            <td colspan="7">
              <div class="group-header-content">
                <div class="group-header-left">
                  <span class="group-chevron">${chevron}</span>
                  <span>${flagIcon} ${escapeHtml(grp.leagueName)}</span>
                  <span class="group-count-pill">${grp.items.length} matches</span>
                </div>
                <div>
                  ${picksCount > 0 ? `<span class="group-picks-pill">${picksCount} pick${picksCount > 1 ? "s" : ""}</span>` : ""}
                  <span class="hint" style="margin-left:8px;">${isCollapsed ? "Click to expand" : "Click to hide"}</span>
                </div>
              </div>
            </td>
          </tr> `);
        cardParts.push(`
          <div class="league-group-card" data-group-league="${escapeHtml(leagueId)}">
            <div class="group-header-left">
              <span class="group-chevron">${chevron}</span>
              <span>${flagIcon} ${escapeHtml(grp.leagueName)}</span>
              <span class="group-count-pill">${grp.items.length}</span>
            </div>
            <div>
              ${picksCount > 0 ? `<span class="group-picks-pill">${picksCount} pick${picksCount > 1 ? "s" : ""}</span>` : ""}
            </div>
          </div> `);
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

  // --- Past (Model Accuracy Backtest) ---
  function loadPastStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(PAST_STORAGE_KEY) || "{}");
      if (raw && typeof raw === "object" && raw.entries && typeof raw.entries === "object") {
        return raw;
      }
    } catch {}
    return { entries: {} };
  }

  function savePastStore(store) {
    try {
      localStorage.setItem(PAST_STORAGE_KEY, JSON.stringify(store));
    } catch {}
    refreshSettingsDbMeta();
  }

  function hasValidActualCorners(val) {
    if (val === null || val === undefined || val === "") return false;
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 && n <= 50;
  }

  function formatShortDateFromIso(isoStr) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) {
      const [, m, d] = isoStr.split("-");
      return `${d}/${m}`;
    }
    return isoStr || "-";
  }

  function buildPastMatchDedupKey(fxLike) {
    if (!fxLike || !fxLike.home || !fxLike.away) return "";
    const lg = mapApiLeagueId(fxLike.league || "epl");
    const dg = String(fxLike.dateGroup || "").trim().slice(0, 10);
    const h = normTeamLookup(fxLike.home);
    const a = normTeamLookup(fxLike.away);
    if (!h || !a) return "";
    return `${lg}|${dg}|${h}|${a}`;
  }

  function isPastMatchTombstoned(id, fxLike, tombstoneMap = null) {
    const mapObj = tombstoneMap || loadTombstoneMap(TOMBSTONE_PAST_KEY);
    const cleanId = String(id || (fxLike && fxLike.id) || "").trim();
    if (cleanId && mapObj[cleanId]) return true;
    const dKey = buildPastMatchDedupKey(fxLike);
    if (dKey && mapObj[`dedup:${dKey}`]) return true;
    return false;
  }

  function getHiddenScheduleMatches() {
    const deletedPastMap = loadTombstoneMap(TOMBSTONE_PAST_KEY);
    const scheduleList = D.UPCOMING_FIXTURES || [];
    return scheduleList.filter((fx) => fx && fx.id && isPastMatchTombstoned(fx.id, fx, deletedPastMap));
  }

  function buildPastDataset(state, nowMs = Date.now()) {
    const store = loadPastStore();
    const entries = store.entries || {};
    const deletedPastMap = loadTombstoneMap(TOMBSTONE_PAST_KEY);
    const scheduleList = D.UPCOMING_FIXTURES || [];
    const scheduleIds = new Set();
    const combined = [];
    const refLine = activeScanLine;

    scheduleList.forEach((fx) => {
      if (!fx || !fx.id) return;
      scheduleIds.add(fx.id);
      if (isPastMatchTombstoned(fx.id, fx, deletedPastMap)) return;
      const saved = entries[fx.id];
      combined.push({
        fx,
        saved: saved || null,
        isCustom: false,
      });
    });

    Object.keys(entries).forEach((id) => {
      if (scheduleIds.has(id)) return;
      const saved = entries[id];
      if (!saved || !saved.home || !saved.away) return;
      if (isPastMatchTombstoned(id, saved, deletedPastMap)) return;
      combined.push({
        fx: {
          id,
          league: saved.league || "epl",
          dateGroup: saved.dateGroup || "",
          thaiDate: saved.thaiDate || formatShortDateFromIso(saved.dateGroup),
          thaiTime: saved.thaiTime || "FT",
          kickoffISO: saved.kickoffISO || (saved.dateGroup ? `${saved.dateGroup}T00:00:00+07:00` : ""),
          home: saved.home,
          away: saved.away,
        },
        saved,
        isCustom: true,
      });
    });

    const items = [];
    combined.forEach(({ fx, saved, isCustom }) => {
      let computed = computeFixtureRow(fx, state, refLine);
      if (!computed && saved && Number.isFinite(Number(saved.savedLambda))) {
        const lg = getEffectiveLeague(fx.league) || { id: fx.league, name: fx.league, flag: "" };
        const lam = Number(saved.savedLambda);
        const totPMF = M.getTotalPMF(lam * 0.54, lam * 0.46, state.distMode, state.varMultiplier);
        const signal = evaluateFixtureSignal(totPMF, refLine);
        const fairInfo = M.fairHalfLine(totPMF);
        computed = {
          fx,
          lg,
          homeLambda: lam * 0.54,
          awayLambda: lam * 0.46,
          totalLambda: lam,
          fairLine: fairInfo.line,
          signal,
          homeEstimated: false,
          awayEstimated: false,
        };
      }
      if (!computed) return;

      const kMs = fx.kickoffISO ? new Date(fx.kickoffISO).getTime() : NaN;
      const hasActual = saved ? hasValidActualCorners(saved.actualCorners) : false;
      const actualCorners = hasActual ? Math.round(Number(saved.actualCorners)) : null;
      const timeFinished = Number.isFinite(kMs) ? nowMs > kMs + 120 * 60 * 1000 : isCustom;
      const isFinished = Boolean(isCustom || hasActual || timeFinished);

      const leanSide = computed.signal.side;
      const isPushActual = hasActual && Math.abs(actualCorners - refLine) < 1e-9;
      const leanHit = hasActual && !isPushActual ? (leanSide === "over" ? actualCorners > refLine : actualCorners < refLine) : null;
      const diffLambda = hasActual ? actualCorners - computed.totalLambda : null;

      items.push({
        ...computed,
        isCustom,
        isFinished,
        hasActual,
        actualCorners,
        leanSide,
        leanHit,
        diffLambda,
        sortMs: Number.isFinite(kMs) ? kMs : 0,
      });
    });

    items.sort((a, b) => {
      if (a.isFinished !== b.isFinished) return a.isFinished ? -1 : 1;
      return b.sortMs - a.sortMs;
    });

    return items;
  }

  function renderPastModelCell(item) {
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
    const delBtn = `<button type="button" class="past-del-btn" data-past-del="${escapeHtml(item.fx.id)}" title="${delTitle}" aria-label="${delTitle}">&times;</button>`;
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

  function renderPastLeagueBreakdown(gradedItems) {
    if (!els.pastLeagueBreakdownWrap || !els.pastLeagueGrid) return;
    if (gradedItems.length === 0) {
      els.pastLeagueBreakdownWrap.style.display = "none";
      return;
    }
    els.pastLeagueBreakdownWrap.style.display = "";

    const byLeague = new Map();
    gradedItems.forEach((it) => {
      const lid = it.fx.league;
      if (!byLeague.has(lid)) {
        const meta = LEAGUE_META_DISPLAY[lid];
        byLeague.set(lid, {
          lid,
          lg: it.lg,
          name: meta ? `${meta.country} ${meta.label.replace(/\s*\(Draft\)/i, "")}` : (it.lg ? it.lg.name : lid),
          items: [],
        });
      }
      byLeague.get(lid).items.push(it);
    });

    const sortedLeagues = Array.from(byLeague.values()).sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name));
    if (els.pastLeagueToggleText) {
      const filterHint = activePastLeague !== "all" ? " · Filtered (click league to reset)" : " · Click a league to filter";
      els.pastLeagueToggleText.textContent = `League Accuracy & Bias Breakdown (${sortedLeagues.length} league${sortedLeagues.length > 1 ? "s" : ""})${pastLeagueBreakdownOpen ? filterHint : ""}`;
    }
    if (els.pastLeagueChevron) {
      els.pastLeagueChevron.textContent = pastLeagueBreakdownOpen ? "▾" : "▸";
    }
    if (els.togglePastLeagueBtn) {
      els.togglePastLeagueBtn.setAttribute("aria-expanded", pastLeagueBreakdownOpen ? "true" : "false");
    }
    els.pastLeagueGrid.style.display = pastLeagueBreakdownOpen ? "grid" : "none";
    if (!pastLeagueBreakdownOpen) return;

    els.pastLeagueGrid.innerHTML = sortedLeagues
      .map((grp) => {
        const n = grp.items.length;
        const picks = grp.items.filter((x) => x.signal && x.signal.isPick);
        const pickHits = picks.filter((x) => x.leanHit).length;
        const leanHits = grp.items.filter((x) => x.leanHit).length;
        const hitRateTxt = picks.length > 0
          ? `${((pickHits / picks.length) * 100).toFixed(0)}% Picks (${pickHits}/${picks.length})`
          : `${((leanHits / n) * 100).toFixed(0)}% Leans (${leanHits}/${n})`;
        const mae = grp.items.reduce((s, x) => s + Math.abs(x.diffLambda), 0) / n;
        const bias = grp.items.reduce((s, x) => s + x.diffLambda, 0) / n;
        const biasSign = bias >= 0 ? "+" : "";
        const biasCls = bias >= 0.75 ? "text-pos" : bias <= -0.75 ? "text-neg" : "";
        const isSel = activePastLeague === grp.lid ? " is-active-lg" : "";
        return `
          <button type="button" class="past-lg-card${isSel}" data-past-lgcard="${escapeHtml(grp.lid)}" title="Filter Past table by ${escapeHtml(grp.name)}">
            <div class="past-lg-top">
              <span class="past-lg-name">${renderLeagueMiniFlag(grp.lid, grp.lg)} ${escapeHtml(grp.name)}</span>
              <span class="past-lg-cnt">${n}m</span>
            </div>
            <div class="past-lg-hit">${escapeHtml(hitRateTxt)}</div>
            <div class="past-lg-sub">MAE ${mae.toFixed(1)} &middot; Bias <strong class="${biasCls}">${biasSign}${bias.toFixed(2)}</strong></div>
          </button> `;
      })
      .join("");
  }

  function updatePastBadgesAndSummary(allItems) {
    const graded = allItems.filter((it) => it.hasActual);
    const finishedCount = allItems.filter((it) => it.isFinished).length;
    const lineTxt = activeScanLine.toFixed(1);

    if (els.pastModelColHeader) {
      els.pastModelColHeader.textContent = `Model @ ${lineTxt}`;
    }
    if (els.restoreHiddenPastBtn) {
      const hiddenSched = getHiddenScheduleMatches();
      if (hiddenSched.length > 0) {
        els.restoreHiddenPastBtn.style.display = "";
        els.restoreHiddenPastBtn.innerHTML = `&#8634; Restore Hidden (${hiddenSched.length})`;
      } else {
        els.restoreHiddenPastBtn.style.display = "none";
      }
    }
    if (els.topPastCountBadge) {
      els.topPastCountBadge.textContent = String(graded.length);
    }
    if (els.mobilePastCountBadge) {
      els.mobilePastCountBadge.textContent = String(graded.length);
      els.mobilePastCountBadge.style.display = graded.length > 0 ? "inline-block" : "none";
    }
    if (graded.length === 0 && !allItems.some((it) => it.isCustom) && clearPastArmed) {
      disarmClearPastBtn();
    }

    if (els.pastScopeSlicer) {
      const finBtn = els.pastScopeSlicer.querySelector('[data-pastscope="finished"]');
      const allBtn = els.pastScopeSlicer.querySelector('[data-pastscope="all"]');
      if (finBtn) finBtn.textContent = `Finished (${finishedCount})`;
      if (allBtn) allBtn.textContent = `All Schedule (${allItems.length})`;
    }

    renderPastLeagueBreakdown(graded);

    if (!els.pastSummary) return;

    const hot70Graded = graded.filter((it) => it.signal && it.signal.isHot70);
    const hot70Hits = hot70Graded.filter((it) => it.leanHit).length;
    const hot70Txt = hot70Graded.length > 0
      ? `${((hot70Hits / hot70Graded.length) * 100).toFixed(1)}%`
      : "-";
    const hot70Sub = hot70Graded.length > 0
      ? `${hot70Hits} / ${hot70Graded.length} hits (@ ${lineTxt})`
      : `No graded 70%+ picks (@ ${lineTxt})`;

    const picksGraded = graded.filter((it) => it.signal && it.signal.isPick);
    const picksHits = picksGraded.filter((it) => it.leanHit).length;
    const overPicks = picksGraded.filter((it) => it.leanSide === "over");
    const underPicks = picksGraded.filter((it) => it.leanSide === "under");
    const overHits = overPicks.filter((it) => it.leanHit).length;
    const underHits = underPicks.filter((it) => it.leanHit).length;
    const picksTxt = picksGraded.length > 0
      ? `${((picksHits / picksGraded.length) * 100).toFixed(1)}%`
      : "-";
    const picksSub = picksGraded.length > 0
      ? `${picksHits}/${picksGraded.length} · O ${overHits}/${overPicks.length} · U ${underHits}/${underPicks.length}`
      : `No graded ≥58% picks (@ ${lineTxt})`;

    const leanHits = graded.filter((it) => it.leanHit).length;
    const leanTxt = graded.length > 0
      ? `${((leanHits / graded.length) * 100).toFixed(1)}%`
      : "-";
    const scopePoolSize = activePastScope === "finished" ? finishedCount : allItems.length;
    const leanSub = `${leanHits}/${graded.length} lean hits · Graded ${graded.length}/${scopePoolSize}`;

    let maeTxt = "-";
    let biasSub = "Enter actual corners (Enter / ↓ jumps row)";
    if (graded.length > 0) {
      const absSum = graded.reduce((acc, it) => acc + Math.abs(it.diffLambda), 0);
      const signedSum = graded.reduce((acc, it) => acc + it.diffLambda, 0);
      const mae = absSum / graded.length;
      const bias = signedSum / graded.length;
      const biasSign = bias >= 0 ? "+" : "";
      maeTxt = `${mae.toFixed(2)} corners`;
      biasSub = `Bias (Actual − λ): ${biasSign}${bias.toFixed(2)}`;
    }

    els.pastSummary.innerHTML = `
      <div class="past-kpi-card past-kpi-gold">
        <span class="past-kpi-label">🔥 Signal 70 (&ge;70% @ ${lineTxt})</span>
        <strong class="past-kpi-val">${hot70Txt}</strong>
        <span class="past-kpi-sub">${escapeHtml(hot70Sub)}</span>
      </div>
      <div class="past-kpi-card">
        <span class="past-kpi-label">Model Picks (&ge;58% @ ${lineTxt})</span>
        <strong class="past-kpi-val">${picksTxt}</strong>
        <span class="past-kpi-sub">${escapeHtml(picksSub)}</span>
      </div>
      <div class="past-kpi-card">
        <span class="past-kpi-label">All Direction Leans (50%+)</span>
        <strong class="past-kpi-val">${leanTxt}</strong>
        <span class="past-kpi-sub">${escapeHtml(leanSub)}</span>
      </div>
      <div class="past-kpi-card">
        <span class="past-kpi-label">Avg Error (MAE vs &lambda;)</span>
        <strong class="past-kpi-val">${maeTxt}</strong>
        <span class="past-kpi-sub">${escapeHtml(biasSub)}</span>
      </div> `;
  }

  function populatePastLeagueDropdowns() {
    const entries = Object.keys(D.LEAGUES || {}).map((id) => getEffectiveLeague(id)).filter(Boolean);
    if (els.pastLeagueFilter) {
      const prev = els.pastLeagueFilter.value || "all";
      let opts = `<option value="all">All Leagues</option>`;
      entries.forEach((lg) => {
        const meta = LEAGUE_META_DISPLAY[lg.id];
        const cleanName = meta ? `${meta.country} ${meta.label}` : lg.name;
        opts += `<option value="${escapeHtml(lg.id)}">${escapeHtml(cleanName)}</option>`;
      });
      els.pastLeagueFilter.innerHTML = opts;
      if (els.pastLeagueFilter.querySelector(`option[value="${CSS.escape(prev)}"]`)) {
        els.pastLeagueFilter.value = prev;
      }
    }
    if (els.pastAddLeague) {
      const prevAdd = els.pastAddLeague.value;
      let opts = "";
      entries.forEach((lg) => {
        if (getCompetitionTeams(lg.id).length === 0) return;
        const meta = LEAGUE_META_DISPLAY[lg.id];
        const cleanName = meta ? `${meta.country} ${meta.label}` : lg.name;
        opts += `<option value="${escapeHtml(lg.id)}">${escapeHtml(cleanName)}</option>`;
      });
      els.pastAddLeague.innerHTML = opts;
      if (prevAdd && els.pastAddLeague.querySelector(`option[value="${CSS.escape(prevAdd)}"]`)) {
        els.pastAddLeague.value = prevAdd;
      }
      syncPastAddTeamOptions();
    }
    if (els.pastAddDate && !els.pastAddDate.value) {
      els.pastAddDate.value = getIctDateString();
    }
  }

  function syncPastAddTeamOptions() {
    if (!els.pastAddLeague || !els.pastAddHome || !els.pastAddAway) return;
    const lid = els.pastAddLeague.value;
    const compTeams = getCompetitionTeams(lid);
    const htmlOpts = compTeams
      .map(({ team }) => `<option value="${escapeHtml(team.name)}">${escapeHtml(team.name)}</option>`)
      .join("");
    els.pastAddHome.innerHTML = htmlOpts;
    els.pastAddAway.innerHTML = htmlOpts;
    if (compTeams.length > 1) {
      els.pastAddAway.selectedIndex = 1;
    }
  }

  function filterPastItems(allItems) {
    const q = (els.pastSearch && els.pastSearch.value ? els.pastSearch.value : "").trim().toLowerCase();
    return allItems.filter((it) => {
      if (activePastScope === "finished" && !it.isFinished) return false;
      if (activePastLeague !== "all" && it.fx.league !== activePastLeague) return false;
      if (q && !it.fx.home.toLowerCase().includes(q) && !it.fx.away.toLowerCase().includes(q)) return false;
      if (activePastFilter === "hot70" && !(it.signal && it.signal.isHot70)) return false;
      if (activePastFilter === "picks" && !(it.signal && it.signal.isPick)) return false;
      if (activePastFilter === "over" && it.leanSide !== "over") return false;
      if (activePastFilter === "under" && it.leanSide !== "under") return false;
      if (activePastFilter === "graded" && !it.hasActual) return false;
      if (activePastFilter === "pending" && it.hasActual) return false;
      return true;
    });
  }

  function renderPast() {
    if (!els.pastBody) return;
    const state = readState();
    const allItems = buildPastDataset(state);
    updatePastBadgesAndSummary(allItems);

    const rows = filterPastItems(allItems);
    if (rows.length === 0) {
      const emptyHint =
        activePastScope === "finished"
          ? `No finished matches match current filters — switch Scope to "All Schedule" or click "+ Add Match" to test any matchup.`
          : "No matches match current filters.";
      els.pastBody.innerHTML = `<tr><td colspan="6" style="color:var(--muted); padding:18px;">${escapeHtml(emptyHint)}</td></tr>`;
      if (els.pastCards) {
        els.pastCards.innerHTML = `<div style="color:var(--muted); padding:14px; text-align:center; font-size:0.78rem;">${escapeHtml(emptyHint)}</div>`;
      }
      return;
    }

    els.pastBody.innerHTML = rows
      .map((it) => {
        const hotCls = it.signal && it.signal.isHot70 ? " fx-hot70" : "";
        const hMark = it.homeEstimated ? ` <span style="color:var(--muted);">*</span>` : "";
        const aMark = it.awayEstimated ? ` <span style="color:var(--muted);">*</span>` : "";
        const valAttr = it.hasActual ? String(it.actualCorners) : "";
        return `
          <tr class="${hotCls}" data-past-row="${escapeHtml(it.fx.id)}">
            <td>${escapeHtml(it.fx.thaiDate)} <strong>${escapeHtml(it.fx.thaiTime)}</strong>${renderLeagueMiniFlag(it.fx.league, it.lg)}</td>
            <td class="past-match-td">
              <button type="button" class="past-match-link" data-past-open="${escapeHtml(it.fx.id)}" title="Open in Analysis">${escapeHtml(it.fx.home)}${hMark} vs ${escapeHtml(it.fx.away)}${aMark}</button>
            </td>
            <td><strong>${it.totalLambda.toFixed(2)}</strong> <span class="hint">(F ${it.fairLine.toFixed(1)})</span></td>
            <td>${renderPastModelCell(it)}</td>
            <td>
              <input type="number" class="past-actual-input" inputmode="numeric" min="0" max="40" step="1" placeholder="-" value="${escapeHtml(valAttr)}" data-past-id="${escapeHtml(it.fx.id)}" aria-label="Actual corners for ${escapeHtml(it.fx.home)} vs ${escapeHtml(it.fx.away)}" />
            </td>
            <td class="past-result-cell" data-past-res="${escapeHtml(it.fx.id)}">${renderPastResultHtml(it)}</td>
          </tr> `;
      })
      .join("");

    if (els.pastCards) {
      els.pastCards.innerHTML = rows
        .map((it) => {
          const hotCls = it.signal && it.signal.isHot70 ? " fx-hot70" : "";
          const hMark = it.homeEstimated ? ` <span style="color:var(--muted);">*</span>` : "";
          const aMark = it.awayEstimated ? ` <span style="color:var(--muted);">*</span>` : "";
          const valAttr = it.hasActual ? String(it.actualCorners) : "";
          return `
            <div class="past-card${hotCls}" data-past-card="${escapeHtml(it.fx.id)}">
              <div class="past-card-top">
                <span>${renderLeagueMiniFlag(it.fx.league, it.lg)} ${escapeHtml(it.fx.thaiDate)} <strong>${escapeHtml(it.fx.thaiTime)}</strong></span>
                <span>&lambda; <strong>${it.totalLambda.toFixed(2)}</strong> &middot; Fair ${it.fairLine.toFixed(1)}</span>
              </div>
              <div class="past-card-mid">
                <button type="button" class="past-match-link" data-past-open="${escapeHtml(it.fx.id)}">${escapeHtml(it.fx.home)}${hMark} vs ${escapeHtml(it.fx.away)}${aMark}</button>
                <span>${renderPastModelCell(it)}</span>
              </div>
              <div class="past-card-foot">
                <label class="past-card-input-wrap">
                  <span>Actual:</span>
                  <input type="number" class="past-actual-input" inputmode="numeric" min="0" max="40" step="1" placeholder="-" value="${escapeHtml(valAttr)}" data-past-id="${escapeHtml(it.fx.id)}" />
                </label>
                <div class="past-result-cell" data-past-res="${escapeHtml(it.fx.id)}">${renderPastResultHtml(it)}</div>
              </div>
            </div> `;
        })
        .join("");
    }
  }

  function handlePastActualInput(fxId, rawValue, sourceInput) {
    if (!fxId) return;
    const state = readState();
    const store = loadPastStore();
    const trimmed = String(rawValue ?? "").trim();

    const schedFx = (D.UPCOMING_FIXTURES || []).find((f) => f.id === fxId);
    const existing = store.entries[fxId];

    const nowIso = new Date().toISOString();
    if (trimmed === "") {
      if (existing && existing.isCustom) {
        existing.actualCorners = null;
        existing.updatedAt = nowIso;
      } else {
        delete store.entries[fxId];
      }
    } else {
      const parsed = Math.min(40, Math.max(0, Math.round(Number(trimmed))));
      if (!Number.isFinite(parsed)) return;
      const refFx = schedFx || (existing ? {
        id: fxId,
        league: existing.league,
        dateGroup: existing.dateGroup,
        thaiDate: existing.thaiDate,
        thaiTime: existing.thaiTime,
        kickoffISO: existing.kickoffISO,
        home: existing.home,
        away: existing.away,
      } : null);
      if (!refFx) return;
      const row = computeFixtureRow(refFx, state, activeScanLine);
      store.entries[fxId] = {
        id: fxId,
        league: refFx.league,
        dateGroup: refFx.dateGroup || "",
        thaiDate: refFx.thaiDate || "",
        thaiTime: refFx.thaiTime || "FT",
        kickoffISO: refFx.kickoffISO || "",
        home: refFx.home,
        away: refFx.away,
        actualCorners: parsed,
        isCustom: Boolean(existing && existing.isCustom),
        savedLambda: row ? Number(row.totalLambda.toFixed(2)) : (existing ? existing.savedLambda : 9.5),
        savedOver95: row ? Number(row.signal.pLineOver.toFixed(4)) : (existing ? existing.savedOver95 : 0.5),
        updatedAt: nowIso,
      };
    }

    savePastStore(store);

    const allItems = buildPastDataset(state);
    updatePastBadgesAndSummary(allItems);
    const updatedItem = allItems.find((it) => it.fx.id === fxId);

    document.querySelectorAll(`.past-actual-input[data-past-id="${CSS.escape(fxId)}"]`).forEach((inp) => {
      if (inp !== sourceInput) {
        inp.value = updatedItem && updatedItem.hasActual ? String(updatedItem.actualCorners) : "";
      }
    });
    if (updatedItem) {
      const resHtml = renderPastResultHtml(updatedItem);
      document.querySelectorAll(`.past-result-cell[data-past-res="${CSS.escape(fxId)}"]`).forEach((cell) => {
        cell.innerHTML = resHtml;
      });
    }
  }

  function exportPastCSV() {
    const allItems = buildPastDataset(readState());
    const graded = allItems.filter((it) => it.hasActual || it.isCustom);
    const exportList = graded.length > 0 ? graded : allItems.filter((it) => it.isFinished);
    if (exportList.length === 0) return;

    const headers = [ "id", "dateGroup", "thaiDate", "thaiTime", "league", "home", "away", "expLambda", "modelSide", "modelProbPct", "tier", "actualCorners", "result", "errorVsLambda",
    ];
    const lines = [headers.join(",")];
    exportList.forEach((it) => {
      const tier = it.signal.isHot70 ? "70%+" : it.signal.isPick ? "58%+" : "Lean";
      const result = !it.hasActual
        ? "Pending"
        : it.leanHit === null
        ? "PUSH"
        : it.signal.isPick
        ? (it.leanHit ? "HIT" : "MISS")
        : (it.leanHit ? "LEAN_HIT" : "LEAN_MISS");
      const rowVals = [
        it.fx.id,
        it.fx.dateGroup || "",
        it.fx.thaiDate || "",
        it.fx.thaiTime || "",
        it.fx.league || "",
        it.fx.home,
        it.fx.away,
        it.totalLambda.toFixed(2),
        it.leanSide.toUpperCase(),
        (it.signal.prob * 100).toFixed(1),
        tier,
        it.hasActual ? it.actualCorners : "",
        result,
        it.hasActual ? it.diffLambda.toFixed(2) : "",
      ];
      lines.push(rowVals.map(csvEscape).join(","));
    });

    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `corner_analytics_past_${getIctDateString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importPastCSV(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "").replace(/^\uFEFF/, "");
      const rows = text.split(/\r?\n/).filter((r) => r.trim().length > 0);
      if (rows.length < 2) return;
      const store = loadPastStore();
      const schedMap = new Map((D.UPCOMING_FIXTURES || []).map((f) => [f.id, f]));
      let imported = 0;

      for (let i = 1; i < rows.length; i++) {
        const cols = parseCSVLine(rows[i]);
        if (cols.length < 12) continue;
        const id = cols[0] || `custom_${Date.now()}_${i}`;
        const dateGroup = cols[1] || getIctDateString();
        const thaiDate = cols[2] || formatShortDateFromIso(dateGroup);
        const thaiTime = cols[3] || "FT";
        const league = cols[4] || "epl";
        const home = cols[5];
        const away = cols[6];
        if (!home || !away) continue;
        const expLam = parseFloat(cols[7]) || 9.5;
        const side = String(cols[8] || "OVER").toLowerCase() === "under" ? "under" : "over";
        const probPct = Math.min(99.9, Math.max(50, parseFloat(cols[9]) || 50)) / 100;
        const pOver = side === "over" ? probPct : 1 - probPct;
        const rawAct = cols[11];
        const hasAct = hasValidActualCorners(rawAct);
        const isSched = schedMap.has(id);
        if (!hasAct && isSched) continue;

        store.entries[id] = {
          id,
          league,
          dateGroup,
          thaiDate,
          thaiTime,
          kickoffISO: isSched ? schedMap.get(id).kickoffISO : `${dateGroup}T00:00:00+07:00`,
          home,
          away,
          actualCorners: hasAct ? Math.round(Number(rawAct)) : null,
          isCustom: !isSched,
          savedLambda: expLam,
          savedOver95: Number(pOver.toFixed(4)),
        };
        imported++;
      }

      if (imported > 0) {
        Object.values(store.entries || {}).forEach((entry) => {
          if (entry && entry.id) clearDeletedPastTombstone(entry.id, entry);
        });
        savePastStore(store);
        recomputePastCalibrationModel();
        renderPast();
      }
    };
    reader.readAsText(file);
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
    refreshSettingsDbMeta();
  }

  let activeLedgerMode = "all";
  let activeLedgerFilter = "all";
  let ledgerCalOpen = false;

  function formatLedgerMarketHtml(marketLabel) {
    const raw = String(marketLabel || "").trim();
    if (raw.startsWith("[Live]")) {
      const clean = raw.replace(/^\[Live\]\s*/i, "");
      return `<div class="ledger-mkt-wrap"><span class="ledger-mode-pill is-live">Live</span><span class="ledger-mkt-txt">${escapeHtml(clean)}</span></div>`;
    }
    if (raw.startsWith("[Pre]")) {
      const clean = raw.replace(/^\[Pre\]\s*/i, "");
      return `<div class="ledger-mkt-wrap"><span class="ledger-mode-pill is-pre">Pre</span><span class="ledger-mkt-txt">${escapeHtml(clean)}</span></div>`;
    }
    return `<span class="ledger-mkt-txt">${escapeHtml(raw)}</span>`;
  }

  function renderCalibration(logs) {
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

  function renderTrackerEquityCurve(logs) {
    if (!els.trackerEquityWrap || !els.trackerEquityChart || !els.trackerRiskPills) return;
    const settled = (logs || [])
      .filter((it) => it && (it.result === "won" || it.result === "lost" || it.result === "push"))
      .slice()
      .sort((a, b) => String(a.createdAt || a.id || "").localeCompare(String(b.createdAt || b.id || "")));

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

  function renderTracker() {
    const logs = loadLogs();
    renderTrackerEquityCurve(logs);
    if (els.topLogCountBadge) els.topLogCountBadge.textContent = String(logs.length);
    if (els.mobileLogCountBadge) {
      els.mobileLogCountBadge.textContent = String(logs.length);
      els.mobileLogCountBadge.style.display = logs.length > 0 ? "inline-block" : "none";
    }
    if (logs.length === 0 && clearLogArmed) disarmClearLogBtn();
    let settled = 0, decisive = 0, wins = 0, losses = 0, pushes = 0, pendingCnt = 0;
    let totalStaked = 0, netProfit = 0, liveDecisive = 0, liveWins = 0, preDecisive = 0, preWins = 0;
    let evSum = 0, oddsSum = 0, preCountAll = 0, liveCountAll = 0;
    logs.forEach((item) => {
      const isL = String(item.marketLabel || "").startsWith("[Live]");
      if (isL) liveCountAll++; else preCountAll++;
      evSum += Number(item.evPct) || 0;
      oddsSum += Number(item.odds) || 0;
      if (item.result === "won" || item.result === "lost" || item.result === "push") {
        settled++;
        const st = Math.max(0, Number(item.stake) || 0);
        const od = Math.max(1, Number(item.odds) || 1);
        totalStaked += st;
        if (item.result === "won" || item.result === "lost") { decisive++; if (isL) liveDecisive++; else preDecisive++; }
        if (item.result === "won") { wins++; if (isL) liveWins++; else preWins++; netProfit += st * (od - 1); }
        else if (item.result === "lost") { losses++; netProfit -= st; }
        else pushes++;
      } else pendingCnt++;
    });
    const modeSlicer = document.getElementById("ledgerModeSlicer");
    if (modeSlicer) {
      const btnAll = modeSlicer.querySelector('[data-ledgermode="all"]');
      const btnPre = modeSlicer.querySelector('[data-ledgermode="pre"]');
      const btnLive = modeSlicer.querySelector('[data-ledgermode="live"]');
      if (btnAll) btnAll.textContent = `All (${logs.length})`;
      if (btnPre) btnPre.textContent = `Pre-Match (${preCountAll})`;
      if (btnLive) btnLive.textContent = `In-Play (${liveCountAll})`;
    }
    const winRateTxt = decisive > 0 ? `${((wins / decisive) * 100).toFixed(1)}%` : "-";
    const roiNum = totalStaked > 0 ? (netProfit / totalStaked) * 100 : 0;
    const roiTxt = totalStaked > 0 ? `${roiNum >= 0 ? "+" : ""}${roiNum.toFixed(1)}%` : "0.0%";
    const pnlValTxt = settled > 0 ? `${netProfit > 0 ? "+" : ""}${netProfit.toLocaleString("en-US", { maximumFractionDigits: 0 })}` : "0";
    const pnlValCls = netProfit > 0 ? "text-pos" : netProfit < 0 ? "text-neg" : "";
    const preWr = preDecisive > 0 ? `${((preWins / preDecisive) * 100).toFixed(0)}%` : "-";
    const liveWr = liveDecisive > 0 ? `${((liveWins / liveDecisive) * 100).toFixed(0)}%` : "-";
    const avgEv = logs.length > 0 ? evSum / logs.length : 0;
    const avgOdds = logs.length > 0 ? oddsSum / logs.length : 0;
    if (els.trackerSummary) {
      els.trackerSummary.innerHTML = `
        <div class="past-kpi-card past-kpi-gold"><span class="past-kpi-label">Net PnL &amp; Settled ROI</span><strong class="past-kpi-val ${pnlValCls}">${pnlValTxt}</strong><span class="past-kpi-sub">ROI ${roiTxt} &middot; Staked ${totalStaked.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span></div>
        <div class="past-kpi-card"><span class="past-kpi-label">Settled Win Rate</span><strong class="past-kpi-val">${winRateTxt}</strong><span class="past-kpi-sub">${wins}W &ndash; ${losses}L &ndash; ${pushes}P &middot; Pending ${pendingCnt}</span></div>
        <div class="past-kpi-card"><span class="past-kpi-label">Pre-Match vs In-Play</span><strong class="past-kpi-val">Pre ${preWr} &middot; Live ${liveWr}</strong><span class="past-kpi-sub">Pre ${preWins}/${preDecisive} &middot; Live ${liveWins}/${liveDecisive} decisive</span></div>
        <div class="past-kpi-card"><span class="past-kpi-label">Ledger Volume &amp; Edge</span><strong class="past-kpi-val">${logs.length} bet${logs.length === 1 ? "" : "s"}</strong><span class="past-kpi-sub">${logs.length > 0 ? `Avg EV ${avgEv >= 0 ? "+" : ""}${avgEv.toFixed(1)}% · Avg Odds ${avgOdds.toFixed(2)}` : "Save bets from Value Check"}</span></div> `;
    }
    renderCalibration(logs);
    if (logs.length === 0) {
      els.trackerBody.innerHTML = `<tr><td colspan="11" style="color: var(--muted); padding: 18px;">No bets logged yet — click "+ Save to Ledger" in Bet Value Check to record a bet.</td></tr>`;
      if (els.trackerCards) els.trackerCards.innerHTML = `<div style="color: var(--muted); padding: 14px; text-align:center; font-size:0.78rem;">No bets logged yet.</div>`;
      return;
    }
    const q = (document.getElementById("ledgerSearch")?.value || "").trim().toLowerCase();
    const indexedLogs = logs.map((item, origIdx) => ({ item, origIdx })).filter(({ item }) => {
      const isLive = String(item.marketLabel || "").startsWith("[Live]");
      if (activeLedgerMode === "pre" && isLive) return false;
      if (activeLedgerMode === "live" && !isLive) return false;
      const res = String(item.result || "pending").toLowerCase();
      if (activeLedgerFilter !== "all" && activeLedgerFilter !== "posev" && res !== activeLedgerFilter) return false;
      if (activeLedgerFilter === "posev" && !(Number(item.evPct) > 0)) return false;
      if (q && !`${item.date || ""} ${item.match || ""} ${item.marketLabel || ""} ${item.note || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (indexedLogs.length === 0) {
      els.trackerBody.innerHTML = `<tr><td colspan="11" style="color: var(--muted); padding: 18px;">No bets match the current filter / search.</td></tr>`;
      if (els.trackerCards) els.trackerCards.innerHTML = `<div style="color: var(--muted); padding: 14px; text-align:center; font-size:0.78rem;">No bets match the current filter / search.</div>`;
      return;
    }
    const computePnl = (item) => {
      const st = Math.max(0, Number(item.stake) || 0);
      const od = Math.max(1, Number(item.odds) || 1);
      if (item.result === "won") return { pnl: `+${(st * (od - 1)).toFixed(0)}`, pnlClass: "text-pos" };
      if (item.result === "lost") return { pnl: `-${st.toFixed(0)}`, pnlClass: "text-neg" };
      if (item.result === "push") return { pnl: "0", pnlClass: "" };
      return { pnl: "-", pnlClass: "" };
    };
    els.trackerBody.innerHTML = indexedLogs.map(({ item, origIdx }) => {
      const { pnl, pnlClass } = computePnl(item);
      const resKey = ["won", "lost", "push", "pending"].includes(item.result) ? item.result : "pending";
      const noteSub = item.note ? `<span class="ledger-match-note" title="${escapeHtml(item.note)}">${escapeHtml(item.note)}</span>` : "";
      return `<tr><td><span class="fx-time-txt">${escapeHtml(item.date)}</span></td><td class="ledger-match-td"><span class="ledger-match-title">${escapeHtml(item.match)}</span>${noteSub}</td><td>${formatLedgerMarketHtml(item.marketLabel)}</td><td><strong>${Number(item.lambda).toFixed(2)}</strong></td><td>${Number(item.probPct).toFixed(1)}%</td><td>${Number(item.odds).toFixed(2)}</td><td class="${item.evPct >= 0 ? "text-pos" : "text-neg"}"><strong>${item.evPct >= 0 ? "+" : ""}${Number(item.evPct).toFixed(1)}%</strong></td><td>${Number(item.stake).toLocaleString("en-US", { maximumFractionDigits: 0 })}</td><td><select class="result-select res-${resKey}" data-idx="${origIdx}"><option value="pending" ${resKey === "pending" ? "selected" : ""}>Pending</option><option value="won" ${resKey === "won" ? "selected" : ""}>Won</option><option value="lost" ${resKey === "lost" ? "selected" : ""}>Lost</option><option value="push" ${resKey === "push" ? "selected" : ""}>Push</option></select></td><td class="${pnlClass}"><strong>${pnl}</strong></td><td><button class="past-del-btn del-log-btn" data-idx="${origIdx}" type="button" title="Delete bet">&times;</button></td></tr>`;
    }).join("");
    if (els.trackerCards) {
      els.trackerCards.innerHTML = indexedLogs.map(({ item, origIdx }) => {
        const { pnl, pnlClass } = computePnl(item);
        const resKey = ["won", "lost", "push", "pending"].includes(item.result) ? item.result : "pending";
        const cardStateCls = resKey === "won" ? " trk-won" : resKey === "lost" ? " trk-lost" : "";
        return `<div class="trk-card${cardStateCls}"><div class="trk-card-top"><div><div class="trk-match">${escapeHtml(item.match)}</div><div class="trk-mkt">${formatLedgerMarketHtml(item.marketLabel)}</div></div><span class="trk-date">${escapeHtml(item.date)}</span></div><div class="trk-stats-row"><div class="trk-stat-cell"><span>Prob / Odds</span><strong>${Number(item.probPct).toFixed(0)}% @ ${Number(item.odds).toFixed(2)}</strong></div><div class="trk-stat-cell"><span>EV%</span><strong class="${item.evPct >= 0 ? "text-pos" : "text-neg"}">${item.evPct >= 0 ? "+" : ""}${Number(item.evPct).toFixed(1)}%</strong></div><div class="trk-stat-cell"><span>Stake</span><strong>${Number(item.stake).toLocaleString("en-US", { maximumFractionDigits: 0 })}</strong></div><div class="trk-stat-cell"><span>PnL</span><strong class="${pnlClass}">${pnl}</strong></div></div><div class="trk-card-actions"><select class="result-select res-${resKey}" data-idx="${origIdx}"><option value="pending" ${resKey === "pending" ? "selected" : ""}>Pending</option><option value="won" ${resKey === "won" ? "selected" : ""}>Won</option><option value="lost" ${resKey === "lost" ? "selected" : ""}>Lost</option><option value="push" ${resKey === "push" ? "selected" : ""}>Push</option></select><button class="past-del-btn del-log-btn" data-idx="${origIdx}" type="button" title="Delete bet">&times;</button></div></div>`;
      }).join("");
    }
  }

  function saveCurrentMatchLog() {
    const evInfo = updateEV();
    if (!lastComputed || !evInfo) return;

    const { state, expected, liveInfo } = lastComputed;
    const marketNames = {
      ft: "FT",
      fh: "1H",
      live: liveInfo ? `Live ${evLiveScope === "fh" ? "1H " : "FT "}${liveInfo.minute}' (${liveInfo.currentCorners}c, ${liveInfo.homeScore}-${liveInfo.awayScore})` : "Live",
    };
    const sideLabel = evInfo.side === "over" ? "Over" : "Under";
    const lambdaUsed =
      evInfo.market === "fh"
        ? expected.totalLambda * state.fhShare
        : evInfo.market === "live" && liveInfo
        ? liveInfo.projFinalTotal
        : expected.totalLambda;

    const stake = Math.max(0, Math.round(parseFloat(els.bankroll.value) || 0));

    const logs = loadLogs();
    logs.unshift({
      logId: `log_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString(),
      date: getIctDateString(),
      match: `${state.homeName} vs ${state.awayName}`,
      marketLabel: `[${evCheckMode === "live" ? "Live" : "Pre"}] ${marketNames[evInfo.market] || "FT"} ${sideLabel} ${evInfo.line}`,
      lambda: Number(lambdaUsed.toFixed(2)),
      probPct: Number((evInfo.res.effectiveModelProb * 100).toFixed(1)),
      odds: Number(evInfo.decOdds.toFixed(2)),
      evPct: Number(evInfo.res.evPercent.toFixed(2)),
      stake,
      result: "pending",
      note: state.matchNote,
    });
    saveLogs(logs);
    renderTracker();
    setActivePageTab(activePageTab, false);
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
    a.download = `corner_analytics_logs_${getIctDateString()}.csv`;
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
    if (!container) return;
    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill-btn");
      if (!btn) return;
      container.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      onPick(btn.dataset[datasetKey]);
      renderFixtures();
    });
  }

  // --- Select Leagues Modal ---
  function getLeagueMatchCounts() {
    const counts = {};
    getActiveFixturesWindow().forEach((fx) => {
      counts[fx.league] = (counts[fx.league] || 0) + 1;
    });
    return counts;
  }

  function renderLeagueModalGrid() {
    const grid = document.getElementById("leagueModalGrid");
    if (!grid) return;
    const counts = getLeagueMatchCounts();
    const entries = Object.keys(D.LEAGUES || {}).map((id) => getEffectiveLeague(id)).filter(Boolean);
    grid.innerHTML = entries
      .map((lg) => {
        const lid = lg.id;
        const cnt = counts[lid] || 0;
        const isInc = activeFixtureLeagues.has(lid);
        const isExc = excludedFixtureLeagues.has(lid);
        const cls = isInc ? "is-included" : isExc ? "is-excluded" : "";
        const mark = isInc ? "✓" : isExc ? "✕" : "";
        const meta = LEAGUE_META_DISPLAY[lid];
        const flagHtml =
          meta && meta.flagClass
            ? `<span class="flag-svg ${meta.flagClass}" aria-hidden="true"></span>`
            : lg.flag
            ? `<span class="flag-emoji">${lg.flag}</span>`
            : "";
        const cleanName = meta ? `${meta.country} ${meta.label}` : lg.name;
        return `
          <div class="league-check-item ${cls}" data-league="${escapeHtml(lid)}">
            <div class="league-check-left">
              <span class="league-check-box">${mark}</span>
              <span class="league-check-title">${flagHtml}<span>${escapeHtml(cleanName)}</span>${isDraftLeague(lid) ? `<span class="draft-pill">EST</span>` : ""}</span>
            </div>
            <span class="league-check-count">[${cnt}]</span>
          </div> `;
      })
      .join("");
  }

  function syncLeaguePillsUI() {
    const sumEl = document.getElementById("leagueFilterSummary");
    const openBtn = document.getElementById("openLeagueModalBtn");
    if (sumEl) {
      if (activeFixtureLeagues.size > 0) {
        sumEl.textContent = `(${activeFixtureLeagues.size} shown)`;
      } else if (excludedFixtureLeagues.size > 0) {
        sumEl.textContent = `(-${excludedFixtureLeagues.size} hidden)`;
      } else {
        sumEl.textContent = "(All)";
      }
    }
    if (openBtn) {
      openBtn.classList.toggle("active", activeFixtureLeagues.size > 0 || excludedFixtureLeagues.size === 0);
    }
    renderLeagueModalGrid();
  }

  function saveLeagueFilter() {
    try {
      localStorage.setItem(LEAGUE_FILTER_KEY, JSON.stringify(Array.from(activeFixtureLeagues)));
      localStorage.setItem(LEAGUE_EXCLUDE_KEY, JSON.stringify(Array.from(excludedFixtureLeagues)));
    } catch {}
  }

  function setLeagueModalOpen(open) {
    const backdrop = document.getElementById("leagueModalBackdrop");
    if (!backdrop) return;
    if (open) renderLeagueModalGrid();
    backdrop.style.display = open ? "flex" : "none";
  }

  // --- Event Listeners ---
  const modelInputs = [
    els.lgHomeAvg,
    els.lgAwayAvg,
    els.homeName,
    els.homeFor,
    els.homeAgainst,
    els.homeRecentFor,
    els.homeRecentAgainst,
    els.homeMod,
    els.awayName,
    els.awayFor,
    els.awayAgainst,
    els.awayRecentFor,
    els.awayRecentAgainst,
    els.awayMod,
    els.blendMode,
    els.distMode,
    els.varMultiplier,
    els.recentWeight,
    els.fhShare,
    els.matchNote,
    els.evLiveMin,
    els.evLiveHomeScore,
    els.evLiveAwayScore,
    els.evLiveHomeCorners,
    els.evLiveAwayCorners,
    els.evLiveHomeRC,
    els.evLiveAwayRC,
  ];
  modelInputs.forEach((el) => {
    if (!el) return;
    el.addEventListener("input", recalculate);
    if (el.tagName === "SELECT") el.addEventListener("change", recalculate);
  });

  if (els.tabContent) {
    els.tabContent.addEventListener("click", (e) => {
      const tr = e.target.closest(".clickable-market-row");
      if (!tr) return;
      const mkt = tr.dataset.market;
      const line = tr.dataset.line;
      const side = tr.dataset.side;
      if (mkt) {
        const targetMode = mkt === "live" ? "live" : "pre";
        if (evCheckMode !== targetMode) {
          setEvMode(targetMode, false);
        } else {
          syncEvMarketOptions();
        }
        els.evMarket.value = mkt;
      }
      if (line) els.evLine.value = line;
      if (side) {
        els.evSide.value = side;
        syncEvSidePillsUI();
      }
      syncEvMarketPillsUI();
      const loadedBadge = document.getElementById("evLoadedBadge");
      if (loadedBadge) {
        const mktTag = (mkt || "").toUpperCase();
        const sideTag = (side || "over").toUpperCase();
        loadedBadge.textContent = `Loaded: ${mktTag} ${sideTag} ${line || ""}`.trim();
        loadedBadge.style.display = "";
      }
      updateEV();
      if (lastComputed) {
        renderMarketTable(lastComputed);
        renderChart(getChartPmfFromBetValue(lastComputed));
      }
      const evCard = document.querySelector(".ev-card");
      if (evCard) evCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function handleEvMarketChange() {
    if (!els.evMarket) return;
    if (els.evLine) {
      const curL = parseFloat(els.evLine.value);
      if (els.evMarket.value === "fh" && curL > 6.5) {
        els.evLine.value = "4.5";
      } else if ((els.evMarket.value === "ft" || els.evMarket.value === "live") && curL <= 6.0) {
        els.evLine.value = activeScanLine.toFixed(1);
      }
    }
    syncEvMarketPillsUI();
    if (lastComputed) renderMarketTable(lastComputed);
    updateEV();
    if (lastComputed) renderChart(getChartPmfFromBetValue(lastComputed));
  }

  if (els.evMarketPills) {
    els.evMarketPills.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn || !btn.dataset.mkt || !els.evMarket) return;
      els.evMarket.value = btn.dataset.mkt;
      handleEvMarketChange();
    });
  }

  if (els.evSidePills) {
    els.evSidePills.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn || !btn.dataset.side || !els.evSide) return;
      els.evSide.value = btn.dataset.side;
      syncEvSidePillsUI();
      updateEV();
      if (lastComputed) {
        renderMarketTable(lastComputed);
        renderChart(getChartPmfFromBetValue(lastComputed));
      }
    });
  }

  [els.evMarket, els.evSide, els.evLine, els.oddsFormat, els.evOdds, els.bankroll].forEach((el) => {
    if (!el) return;
    const refreshEVAndChart = () => {
      if (el === els.evMarket) {
        handleEvMarketChange();
        return;
      }
      if (el === els.evSide) {
        syncEvSidePillsUI();
      }
      updateEV();
      if (lastComputed) {
        renderMarketTable(lastComputed);
        renderChart(getChartPmfFromBetValue(lastComputed));
      }
    };
    el.addEventListener("input", refreshEVAndChart);
    if (el.tagName === "SELECT") el.addEventListener("change", refreshEVAndChart);
  });

  els.leaguePreset.addEventListener("change", () => {
    const lg = getEffectiveLeague(els.leaguePreset.value);
    if (lg) {
      els.lgHomeAvg.value = lg.lgHomeAvg;
      els.lgAwayAvg.value = lg.lgAwayAvg;
      recalculate();
    }
  });

  els.homeTeamSelect.addEventListener("change", (e) => applyTeamToSide("home", e.target.value));
  els.awayTeamSelect.addEventListener("change", (e) => applyTeamToSide("away", e.target.value));

  els.toggleFixturesBtn.addEventListener("click", () => {
    const hidden = els.fixturesCollapseWrap.style.display === "none";
    els.fixturesCollapseWrap.style.display = hidden ? "" : "none";
    els.toggleFixturesBtn.textContent = hidden ? "Hide Table" : "Show Table";
  });

  document.getElementById("openLeagueModalBtn")?.addEventListener("click", () => setLeagueModalOpen(true));
  document.getElementById("closeLeagueModalBtn")?.addEventListener("click", () => setLeagueModalOpen(false));
  document.getElementById("leagueModalBackdrop")?.addEventListener("click", (e) => {
    if (e.target && e.target.id === "leagueModalBackdrop") setLeagueModalOpen(false);
  });

  document.getElementById("leagueSelectAllBtn")?.addEventListener("click", () => {
    activeFixtureLeagues.clear();
    excludedFixtureLeagues.clear();
    saveLeagueFilter();
    syncLeaguePillsUI();
    renderFixtures();
  });

  document.getElementById("leagueClearAllBtn")?.addEventListener("click", () => {
    const allIds = Object.keys(D.LEAGUES || {});
    activeFixtureLeagues.clear();
    excludedFixtureLeagues = new Set(allIds);
    saveLeagueFilter();
    syncLeaguePillsUI();
    renderFixtures();
  });

  document.getElementById("leagueTop5Btn")?.addEventListener("click", () => {
    activeFixtureLeagues = new Set(["epl", "bundesliga", "laliga", "seriea", "ligue1", "ucl"]);
    excludedFixtureLeagues.clear();
    saveLeagueFilter();
    syncLeaguePillsUI();
    renderFixtures();
  });

  document.getElementById("leagueCupsBtn")?.addEventListener("click", () => {
    activeFixtureLeagues = new Set([ "epl", "bundesliga", "laliga", "seriea", "ligue1", "facup", "eflcup", "dfbpokal", "copadelrey", "coppaitalia", "coupedefrance",
    ]);
    excludedFixtureLeagues.clear();
    saveLeagueFilter();
    syncLeaguePillsUI();
    renderFixtures();
  });

  document.getElementById("leagueUefaBtn")?.addEventListener("click", () => {
    activeFixtureLeagues = new Set(["ucl", "uel", "uecl"]);
    excludedFixtureLeagues.clear();
    saveLeagueFilter();
    syncLeaguePillsUI();
    renderFixtures();
  });



  document.getElementById("leagueModalGrid")?.addEventListener("click", (e) => {
    const item = e.target.closest(".league-check-item");
    if (!item) return;
    const lid = item.dataset.league;
    if (!lid) return;
    if (activeFixtureLeagues.has(lid)) {
      activeFixtureLeagues.delete(lid);
      excludedFixtureLeagues.add(lid);
    } else if (excludedFixtureLeagues.has(lid)) {
      excludedFixtureLeagues.delete(lid);
    } else {
      activeFixtureLeagues.add(lid);
    }
    saveLeagueFilter();
    syncLeaguePillsUI();
    renderFixtures();
  });

  function handleDatePick(v) {
    activeDateFilter = v || "all";
    if (els.dateSlicer) {
      els.dateSlicer.querySelectorAll(".pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.date === activeDateFilter));
    }
    const isSpecific = /^\d{4}-\d{2}-\d{2}$/.test(activeDateFilter);
    if (els.datePickerBtn) {
      els.datePickerBtn.classList.toggle("active", isSpecific);
    }
    if (els.datePickerLabel) {
      els.datePickerLabel.textContent = isSpecific ? formatDateGroupLabel(activeDateFilter) : "Calendar";
    }
    renderFixtures();
  }
  if (els.dateSlicer) {
    els.dateSlicer.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill-btn");
      if (!btn || !btn.dataset.date) return;
      handleDatePick(btn.dataset.date);
    });
  }
  if (els.datePickerBtn) {
    els.datePickerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = els.datePickerPopup && els.datePickerPopup.style.display !== "none";
      setDatePickerOpen(!isOpen);
    });
  }
  if (els.dpPrevMonth) {
    els.dpPrevMonth.addEventListener("click", (e) => {
      e.stopPropagation();
      dpCursorMonth--;
      if (dpCursorMonth < 0) {
        dpCursorMonth = 11;
        dpCursorYear--;
      }
      renderCalendarGrid();
    });
  }
  if (els.dpNextMonth) {
    els.dpNextMonth.addEventListener("click", (e) => {
      e.stopPropagation();
      dpCursorMonth++;
      if (dpCursorMonth > 11) {
        dpCursorMonth = 0;
        dpCursorYear++;
      }
      renderCalendarGrid();
    });
  }
  if (els.dpGrid) {
    els.dpGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".dp-day");
      if (!btn || !btn.dataset.iso) return;
      handleDatePick(btn.dataset.iso);
      setDatePickerOpen(false);
    });
  }
  if (els.dpTodayBtn) {
    els.dpTodayBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      handleDatePick("today");
      setDatePickerOpen(false);
    });
  }
  if (els.dpClearBtn) {
    els.dpClearBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      handleDatePick("all");
      setDatePickerOpen(false);
    });
  }
  if (els.datePickerBackdrop) {
    els.datePickerBackdrop.addEventListener("click", (e) => {
      e.stopPropagation();
      setDatePickerOpen(false);
    });
  }
  document.addEventListener("click", (e) => {
    if (!els.datePickerPopup || els.datePickerPopup.style.display === "none") return;
    if (!e.target.closest(".date-picker-wrap")) {
      setDatePickerOpen(false);
    }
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
        activeSortDir = picked === "prob" || picked === "lam" || picked === "fair" || picked === "over95" ? "desc" : "asc";
      }
      updateSortLabels();
      renderFixtures();
    });
  }

  if (els.resetFiltersBtn) {
    els.resetFiltersBtn.addEventListener("click", () => {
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
      hideEstimated = false;
      if (els.hideEstimatedBtn) els.hideEstimatedBtn.classList.remove("btn-toggle-active");
      savePrefs();
      collapsedLeagues.clear();
      renderDateSlicerPills();
      [els.timeSlicer, els.signalSlicer].forEach((c) => {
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
      activeSortDir = picked === "prob" || picked === "lam" || picked === "fair" ? "desc" : "asc";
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
      savePrefs();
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
    const target = document.getElementById("secOutput") || document.querySelector(".main-grid");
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
    const tr = e.target.closest("tr[data-fx-id]");
    const fxId = tr ? tr.dataset.fxId : null;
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

  [els.blendMode, els.distMode, els.varMultiplier, els.recentWeight].forEach((el) => {
    if (!el) return;
    const refreshAllViews = () => {
      renderFixtures();
      renderPast();
    };
    el.addEventListener("input", refreshAllViews);
    el.addEventListener("change", refreshAllViews);
  });

  function syncScanLineUI() {
    if (!els.scanLineSwitch) return;
    const targetStr = activeScanLine.toFixed(1);
    els.scanLineSwitch.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.scanline === targetStr);
    });
  }

  if (els.scanLineSwitch) {
    els.scanLineSwitch.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-scanline]");
      if (!btn || !btn.dataset.scanline) return;
      const nextL = parseFloat(btn.dataset.scanline);
      if (nextL !== 9.5 || nextL === activeScanLine) return;
      activeScanLine = nextL;
      syncScanLineUI();
      if (evCheckMode === "pre" && els.evMarket && els.evMarket.value === "ft" && els.evLine) {
        els.evLine.value = activeScanLine.toFixed(1);
        updateEV();
      }
      savePrefs();
      renderFixtures();
      renderPast();
    });
  }

  els.saveLogBtn.addEventListener("click", saveCurrentMatchLog);
  els.exportCsvBtn.addEventListener("click", exportCSV);
  els.importCsvInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) importCSV(file);
    e.target.value = "";
  });

  els.clearLogBtn.addEventListener("click", () => {
    const logs = loadLogs();
    if (logs.length === 0) return;
    if (!clearLogArmed) {
      clearLogArmed = true;
      els.clearLogBtn.classList.add("btn-danger-armed");
      els.clearLogBtn.textContent = `Confirm (${logs.length})?`;
      if (clearLogTimer) clearTimeout(clearLogTimer);
      clearLogTimer = setTimeout(disarmClearLogBtn, 3500);
      return;
    }
    disarmClearLogBtn();
    localStorage.removeItem(STORAGE_KEY);
    renderTracker();
  });

  els.trackerBody.addEventListener("change", (e) => {
    if (e.target.classList.contains("result-select")) {
      const idx = Number(e.target.dataset.idx);
      const logs = loadLogs();
      if (logs[idx]) {
        logs[idx].result = e.target.value;
        logs[idx].updatedAt = new Date().toISOString();
        saveLogs(logs);
        renderTracker();
      }
    }
  });

  els.trackerBody.addEventListener("click", (e) => {
    const delBtn = e.target.closest(".del-log-btn");
    if (delBtn) {
      const idx = Number(delBtn.dataset.idx);
      const logs = loadLogs();
      if (idx >= 0 && idx < logs.length) {
        logs.splice(idx, 1);
        saveLogs(logs);
        renderTracker();
      }
    }
  });

  if (els.toggleFiltersBtn && els.filtersWrap) {
    els.toggleFiltersBtn.addEventListener("click", () => {
      const hidden = els.filtersWrap.style.display === "none";
      els.filtersWrap.style.display = hidden ? "" : "none";
      els.toggleFiltersBtn.classList.toggle("btn-toggle-active", !hidden);
    });
  }

  [els.oddsFormat, els.bankroll, els.blendMode, els.distMode, els.varMultiplier, els.recentWeight, els.fhShare].forEach((el) => {
    if (!el) return;
    el.addEventListener("change", savePrefs);
    el.addEventListener("input", savePrefs);
  });

  if (els.oddsFormat) {
    els.oddsFormat.addEventListener("change", () => {
      syncOddsFormatTag();
      if (lastComputed) renderMarketTable(lastComputed);
      renderFixtures();
      renderPast();
    });
  }

  if (els.hidePassBtn) {
    els.hidePassBtn.addEventListener("click", () => {
      hidePass = !hidePass;
      els.hidePassBtn.classList.toggle("btn-toggle-active", hidePass);
      savePrefs();
      renderFixtures();
    });
  }

  if (els.hideEstimatedBtn) {
    els.hideEstimatedBtn.addEventListener("click", () => {
      hideEstimated = !hideEstimated;
      els.hideEstimatedBtn.classList.toggle("btn-toggle-active", hideEstimated);
      savePrefs();
      renderFixtures();
    });
  }

  // Load saved user preferences
  const savedPrefs = loadPrefs();
  if (savedPrefs.oddsFormat && els.oddsFormat) {
    const validOdds = ["hk", "decimal", "malay"];
    els.oddsFormat.value = validOdds.includes(savedPrefs.oddsFormat) ? savedPrefs.oddsFormat : "hk";
  }
  if (savedPrefs.bankroll && els.bankroll) els.bankroll.value = savedPrefs.bankroll;
  if (savedPrefs.blendMode && els.blendMode) {
    const validBlends = ["blend", "multiplicative", "simple"];
    els.blendMode.value = validBlends.includes(savedPrefs.blendMode) ? savedPrefs.blendMode : "blend";
  }
  if (savedPrefs.distMode && els.distMode) els.distMode.value = savedPrefs.distMode;
  if (savedPrefs.varMultiplier && els.varMultiplier) els.varMultiplier.value = savedPrefs.varMultiplier;
  if (savedPrefs.recentWeight !== undefined && els.recentWeight) {
    const validRw = ["0", "0.25", "0.35", "0.50"];
    const rwStr = String(savedPrefs.recentWeight);
    els.recentWeight.value = validRw.includes(rwStr) ? rwStr : "0.35";
  }
  if (savedPrefs.fhShare && els.fhShare) els.fhShare.value = savedPrefs.fhShare;
  activeScanLine = 9.5;
  groupByLeague = false;
  if (els.groupByLeagueBtn) els.groupByLeagueBtn.classList.remove("btn-toggle-active");
  if (els.toggleAllGroupsBtn) els.toggleAllGroupsBtn.style.display = "none";
  if (typeof savedPrefs.hidePass === "boolean") {
    hidePass = savedPrefs.hidePass;
    if (els.hidePassBtn) els.hidePassBtn.classList.toggle("btn-toggle-active", hidePass);
  }
  if (typeof savedPrefs.hideEstimated === "boolean") {
    hideEstimated = savedPrefs.hideEstimated;
    if (els.hideEstimatedBtn) els.hideEstimatedBtn.classList.toggle("btn-toggle-active", hideEstimated);
  }

  if (els.trackerCards) {
    els.trackerCards.addEventListener("change", (e) => {
      if (e.target.classList.contains("result-select")) {
        const idx = Number(e.target.dataset.idx);
        const logs = loadLogs();
        if (logs[idx]) {
          logs[idx].result = e.target.value;
          logs[idx].updatedAt = new Date().toISOString();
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
        hideEstimated = false;
        handleDatePick("all");
        syncSlicerActivePill(els.timeSlicer, "time", "all");
        syncSlicerActivePill(els.signalSlicer, "signal", "all");
        if (els.hidePassBtn) els.hidePassBtn.classList.remove("btn-toggle-active");
        if (els.hideEstimatedBtn) els.hideEstimatedBtn.classList.remove("btn-toggle-active");
        savePrefs();
      } else if (qf === "today") {
        activeDateFilter = activeDateFilter === "today" ? "all" : "today";
        handleDatePick(activeDateFilter);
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
      } else if (qf === "hideest") {
        hideEstimated = !hideEstimated;
        if (els.hideEstimatedBtn) els.hideEstimatedBtn.classList.toggle("btn-toggle-active", hideEstimated);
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

  let statsDrawerOpen = false;
  function setStatsDrawerOpen(open) {
    statsDrawerOpen = Boolean(open);
    const secStats = document.getElementById("secStats");
    if (!secStats) return;
    if (statsDrawerOpen) {
      secStats.classList.add("stats-drawer-backdrop");
      secStats.style.display = "flex";
      if (els.statsBodyWrap) els.statsBodyWrap.classList.remove("mobile-collapsed");
    } else {
      secStats.classList.remove("stats-drawer-backdrop");
      secStats.style.display = "none";
    }
  }

  if (els.ambEditStatsBtn) {
    els.ambEditStatsBtn.addEventListener("click", () => setStatsDrawerOpen(true));
  }
  if (els.closeStatsDrawerBtn) {
    els.closeStatsDrawerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setStatsDrawerOpen(false);
    });
  }
  document.getElementById("secStats")?.addEventListener("click", (e) => {
    if (e.target.id === "secStats") setStatsDrawerOpen(false);
  });

  function activateLiveModeAndScroll() {
    setEvMode("live", true);
    recalculate();
    const target = document.getElementById("secValue") || document.getElementById("secOutput");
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
        setActivePageTab("analysis", false);
        document.getElementById("secFixtures")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (dest === "output") {
        setActivePageTab("analysis", false);
        document.getElementById("secOutput")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (dest === "live") {
        setActivePageTab("analysis", false);
        activateLiveModeAndScroll();
      } else if (dest === "value") {
        setActivePageTab("analysis", false);
        document.getElementById("secValue")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (dest === "stats") {
        setActivePageTab("analysis", false);
        setStatsDrawerOpen(true);
      } else if (dest === "past") {
        setActivePageTab("past", true);
      } else if (dest === "log") {
        setActivePageTab("tracker", true);
      }
    });
  }

  if (window.innerWidth <= 768) {
    if (els.filtersWrap) els.filtersWrap.style.display = "none";
    if (els.toggleFiltersBtn) els.toggleFiltersBtn.classList.remove("btn-toggle-active");
  }

  if (els.cotwToggleHideBtn) {
    els.cotwToggleHideBtn.addEventListener("click", () => {
      cotwHidden = !cotwHidden;
      saveCotwPrefs();
      applyCotwLayout();
    });
  }
  if (els.cotwViewListBtn) {
    els.cotwViewListBtn.addEventListener("click", () => {
      cotwTabMode = false;
      saveCotwPrefs();
      applyCotwLayout();
      renderConfidentOfWeek(readState());
    });
  }
  if (els.cotwViewTabBtn) {
    els.cotwViewTabBtn.addEventListener("click", () => {
      cotwTabMode = true;
      cotwFocusIdx = 0;
      saveCotwPrefs();
      applyCotwLayout();
      renderConfidentOfWeek(readState());
    });
  }
  if (els.cotwCards) {
    els.cotwCards.addEventListener("click", (e) => {
      const stepBtn = e.target.closest("[data-cotw-step]");
      if (stepBtn) {
        e.stopPropagation();
        const delta = Number(stepBtn.dataset.cotwStep || 0);
        const totalTxt = els.cotwCountBadge ? parseInt(els.cotwCountBadge.textContent || "1", 10) : 1;
        const n = Math.max(1, Number.isFinite(totalTxt) ? totalTxt : 1);
        cotwFocusIdx = ((cotwFocusIdx + delta) % n + n) % n;
        renderConfidentOfWeek(readState());
        return;
      }
      const card = e.target.closest(".cotw-card");
      if (!card || !card.dataset.id) return;
      loadFixture(card.dataset.id, true);
      scrollToAnalysisOnSelect();
    });
  }
  applyCotwLayout();

  function setActivePageTab(page, shouldScroll = false) {
    activePageTab = page === "tracker" ? "tracker" : page === "past" ? "past" : "analysis";
    try {
      localStorage.setItem(PAGE_TAB_KEY, activePageTab);
    } catch {}

    const mainGrid = document.querySelector("main.main-grid") || document.querySelector(".main-grid");
    const isAnalysis = activePageTab === "analysis";
    const isPast = activePageTab === "past";
    const isTracker = activePageTab === "tracker";

    if (document.body) {
      document.body.dataset.page = activePageTab;
    }
    if (els.secConfidentWeek) els.secConfidentWeek.style.display = isAnalysis ? "" : "none";
    if (els.secFixtures) els.secFixtures.style.display = isAnalysis ? "" : "none";
    if (mainGrid) mainGrid.style.display = isAnalysis ? "" : "none";
    if (els.secPast) els.secPast.style.display = isPast ? "" : "none";
    if (els.secTracker) els.secTracker.style.display = isTracker ? "" : "none";

    if (isPast) {
      renderPast();
    } else if (isTracker) {
      renderTracker();
    }

    if (els.topPageTabs) {
      els.topPageTabs.querySelectorAll(".page-tab-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.page === activePageTab);
      });
    }
    if (els.mobileBottomNav) {
      els.mobileBottomNav.querySelectorAll(".mnav-btn").forEach((b) => {
        const dest = b.dataset.nav;
        const shouldActive = isTracker ? dest === "log" : isPast ? dest === "past" : dest === "fixtures";
        b.classList.toggle("active", shouldActive);
      });
    }
    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  if (els.topPageTabs) {
    els.topPageTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".page-tab-btn");
      if (!btn || !btn.dataset.page) return;
      setActivePageTab(btn.dataset.page, true);
    });
  }

  const secValueEl = document.getElementById("secValue");
  if (secValueEl) {
    secValueEl.addEventListener("click", (e) => {
      const modeBtn = e.target.closest(".ev-mode-switch .pill-btn");
      if (modeBtn && modeBtn.dataset.evmode) {
        setEvMode(modeBtn.dataset.evmode, true);
        activeTab = modeBtn.dataset.evmode === "live" ? "live" : "ft";
        recalculate();
        return;
      }
      const stakeChip = e.target.closest(".ev-stake-chip");
      if (stakeChip && stakeChip.dataset.stake && els.bankroll) {
        els.bankroll.value = stakeChip.dataset.stake;
        savePrefs();
        updateEV();
        return;
      }
      const liveScopeBtn = e.target.closest("[data-livescope]");
      if (liveScopeBtn && liveScopeBtn.dataset.livescope) {
        const nextScope = liveScopeBtn.dataset.livescope === "fh" ? "fh" : "ft";
        if (evLiveScope !== nextScope) {
          evLiveScope = nextScope;
          if (els.evLine) {
            const curL = parseFloat(els.evLine.value);
            if (evLiveScope === "fh" && curL > 6.5) els.evLine.value = "4.5";
            else if (evLiveScope === "ft" && curL <= 6.0) els.evLine.value = "9.5";
          }
          if (els.evLiveMin) {
            const cm = parseFloat(els.evLiveMin.value) || 0;
            if (evLiveScope === "fh" && cm > 45) els.evLiveMin.value = "25";
          }
          syncEvModeUI();
          recalculate();
        }
        return;
      }
      const minChip = e.target.closest(".ev-min-chip");
      if (minChip && minChip.dataset.evmin) {
        const mv = parseInt(minChip.dataset.evmin, 10);
        if (Number.isFinite(mv) && els.evLiveMin) {
          els.evLiveMin.value = String(mv);
          recalculate();
        }
        return;
      }
    });
  }

  if (els.evInlineLiveBox) {
    els.evInlineLiveBox.addEventListener("change", () => recalculate());
  }

  // Settings Drawer, Local DB Override Editor & Full Backup (.json)
  const openSettingsBtn = document.getElementById("openSettingsBtn");
  const closeSettingsBtn = document.getElementById("closeSettingsBtn");
  const settingsBackdrop = document.getElementById("settingsDrawerBackdrop");
  const settingsDrawer = document.getElementById("settingsDrawer");
  const settingsDbMeta = document.getElementById("settingsDbMeta");
  const toggleDbEditorBtn = document.getElementById("toggleDbEditorBtn");
  const dbEditorBox = document.getElementById("dbEditorBox");
  const dbEditLeague = document.getElementById("dbEditLeague");
  const dbEditLgHome = document.getElementById("dbEditLgHome");
  const dbEditLgAway = document.getElementById("dbEditLgAway");
  const dbSaveLeagueBtn = document.getElementById("dbSaveLeagueBtn");
  const dbEditTeam = document.getElementById("dbEditTeam");
  const dbEditHomeFor = document.getElementById("dbEditHomeFor");
  const dbEditHomeAgn = document.getElementById("dbEditHomeAgn");
  const dbEditAwayFor = document.getElementById("dbEditAwayFor");
  const dbEditAwayAgn = document.getElementById("dbEditAwayAgn");
  const dbEditRecFor = document.getElementById("dbEditRecFor");
  const dbEditRecAgn = document.getElementById("dbEditRecAgn");
  const dbEditVerified = document.getElementById("dbEditVerified");
  const dbSaveTeamBtn = document.getElementById("dbSaveTeamBtn");
  const dbResetOverridesBtn = document.getElementById("dbResetOverridesBtn");

  function refreshSettingsDbMeta() {
    if (!settingsDbMeta) return;
    const ovCount = countDbOverrides();
    const pastEntries = Object.keys((loadPastStore().entries) || {}).length;
    const logCount = loadLogs().length;
    let backupTxt = "";
    try {
      const bDate = localStorage.getItem(BACKUP_META_KEY);
      if (bDate) backupTxt = ` · Backup: ${bDate}`;
    } catch {}
    settingsDbMeta.textContent = `DB: ${D.LAST_UPDATED || "2026-12-21"} · Overrides: ${ovCount} · Backtest: ${pastEntries} · Ledger: ${logCount}${backupTxt}`;
  }

  function populateDbEditorLeagues() {
    if (!dbEditLeague) return;
    const prev = dbEditLeague.value;
    let opts = "";
    Object.keys(D.LEAGUES || {}).forEach((lid) => {
      const lg = getEffectiveLeague(lid);
      if (!lg) return;
      const meta = LEAGUE_META_DISPLAY[lid];
      const cleanName = meta ? `${meta.country} ${meta.label}` : lg.name;
      opts += `<option value="${escapeHtml(lid)}">${escapeHtml(cleanName)}</option>`;
    });
    dbEditLeague.innerHTML = opts;
    if (prev && dbEditLeague.querySelector(`option[value="${CSS.escape(prev)}"]`)) {
      dbEditLeague.value = prev;
    } else if (els.leaguePreset && els.leaguePreset.value !== "custom" && dbEditLeague.querySelector(`option[value="${CSS.escape(els.leaguePreset.value)}"]`)) {
      dbEditLeague.value = els.leaguePreset.value;
    }
    syncDbEditorLeagueFields();
  }

  function syncDbEditorLeagueFields() {
    if (!dbEditLeague) return;
    const lid = dbEditLeague.value;
    const lg = getEffectiveLeague(lid, true);
    if (!lg) return;
    if (dbEditLgHome) dbEditLgHome.value = Number(lg.lgHomeAvg).toFixed(2);
    if (dbEditLgAway) dbEditLgAway.value = Number(lg.lgAwayAvg).toFixed(2);

    if (dbEditTeam) {
      const prevTeam = dbEditTeam.value;
      const baseLg = D.LEAGUES[lid];
      const rawTeams = baseLg && Array.isArray(baseLg.teams) && baseLg.teams.length > 0
        ? baseLg.teams.map((t) => ({ sourceLeagueId: lid, team: applyTeamOverride(lid, t, true) }))
        : getCompetitionTeams(lid);
      rawTeams.sort((a, b) => a.team.name.localeCompare(b.team.name));
      dbEditTeam.innerHTML = rawTeams
        .map(({ sourceLeagueId, team }) => {
          const val = `${sourceLeagueId}::${team.name}`;
          const estTag = team.statsEstimated || team.againstEstimated ? " *" : "";
          return `<option value="${escapeHtml(val)}">${escapeHtml(team.name)}${estTag}</option>`;
        })
        .join("");
      if (prevTeam && dbEditTeam.querySelector(`option[value="${CSS.escape(prevTeam)}"]`)) {
        dbEditTeam.value = prevTeam;
      }
      syncDbEditorTeamFields();
    }
  }

  function syncDbEditorTeamFields() {
    if (!dbEditTeam || !dbEditTeam.value) return;
    const [srcLid, ...rest] = dbEditTeam.value.split("::");
    const tName = rest.join("::");
    const rawLg = getEffectiveLeague(srcLid, true);
    const rawHit = rawLg && Array.isArray(rawLg.teams) ? matchTeamInList(rawLg.teams, tName) : null;
    const t = rawHit ? applyTeamOverride(srcLid, rawHit, true) : (findTeamRecord(srcLid, tName) || {}).team;
    if (!t) return;
    const hF = t.homeFor !== undefined ? t.homeFor : t.forAvg;
    const hA = t.homeAgainst !== undefined ? t.homeAgainst : t.againstAvg;
    const aF = t.awayFor !== undefined ? t.awayFor : t.forAvg;
    const aA = t.awayAgainst !== undefined ? t.awayAgainst : t.againstAvg;
    if (dbEditHomeFor) dbEditHomeFor.value = Number(hF).toFixed(2);
    if (dbEditHomeAgn) dbEditHomeAgn.value = Number(hA).toFixed(2);
    if (dbEditAwayFor) dbEditAwayFor.value = Number(aF).toFixed(2);
    if (dbEditAwayAgn) dbEditAwayAgn.value = Number(aA).toFixed(2);
    if (dbEditRecFor) dbEditRecFor.value = t.recentFor !== undefined && t.recentFor !== null ? Number(t.recentFor).toFixed(2) : "";
    if (dbEditRecAgn) dbEditRecAgn.value = t.recentAgainst !== undefined && t.recentAgainst !== null ? Number(t.recentAgainst).toFixed(2) : "";
    if (dbEditVerified) dbEditVerified.checked = !t.statsEstimated && !t.againstEstimated;
  }

  function flashButtonSaved(btn, defaultLabel) {
    if (!btn) return;
    btn.textContent = "Saved ✓";
    setTimeout(() => {
      btn.textContent = defaultLabel;
    }, 1400);
  }

  function refreshAllAfterDbOverride() {
    populateTeamDropdowns();
    populatePastLeagueDropdowns();
    syncLeaguePillsUI();
    if (activeFixtureId) {
      loadFixture(activeFixtureId, false);
    } else {
      recalculate();
      renderFixtures();
    }
    renderPast();
  }

  function saveSideCardToDbOverride(side) {
    const isHome = side === "home";
    const selEl = isHome ? els.homeTeamSelect : els.awayTeamSelect;
    const btnEl = isHome ? els.saveHomeOverrideBtn : els.saveAwayOverrideBtn;
    const rawKey = selEl ? selEl.value : "";
    let targetLid = "";
    let targetName = "";
    if (rawKey && rawKey.includes("::")) {
      const [lid, ...rest] = rawKey.split("::");
      targetLid = lid;
      targetName = rest.join("::");
    } else {
      const typedName = (isHome ? els.homeName.value : els.awayName.value).trim();
      const presetLid = els.leaguePreset && els.leaguePreset.value !== "custom" ? els.leaguePreset.value : "epl";
      const found = findTeamRecord(presetLid, typedName);
      if (!found) return;
      targetLid = found.sourceLeagueId;
      targetName = found.team.name;
    }

    const ov = loadDbOverrides();
    const key = `${targetLid}::${targetName}`;
    const prev = ov.teams[key] || {};
    const fVal = Math.max(0, parseFloat(isHome ? els.homeFor.value : els.awayFor.value) || 0);
    const aVal = Math.max(0, parseFloat(isHome ? els.homeAgainst.value : els.awayAgainst.value) || 0);
    const recFEl = isHome ? els.homeRecentFor : els.awayRecentFor;
    const recAEl = isHome ? els.homeRecentAgainst : els.awayRecentAgainst;
    const recF = recFEl && recFEl.value.trim() !== "" ? Math.max(0, parseFloat(recFEl.value) || 0) : null;
    const recA = recAEl && recAEl.value.trim() !== "" ? Math.max(0, parseFloat(recAEl.value) || 0) : null;

    const patch = { ...prev };
    if (isHome) {
      patch.homeFor = Number(fVal.toFixed(2));
      patch.homeAgainst = Number(aVal.toFixed(2));
    } else {
      patch.awayFor = Number(fVal.toFixed(2));
      patch.awayAgainst = Number(aVal.toFixed(2));
    }
    if (recF !== null) patch.recentFor = Number(recF.toFixed(2));
    else delete patch.recentFor;
    if (recA !== null) patch.recentAgainst = Number(recA.toFixed(2));
    else delete patch.recentAgainst;

    ov.teams[key] = patch;
    saveDbOverrides(ov);
    flashButtonSaved(btnEl, "Save to DB");
    populateTeamDropdowns();
    renderFixtures();
    renderPast();
  }

  if (els.saveHomeOverrideBtn) {
    els.saveHomeOverrideBtn.addEventListener("click", () => saveSideCardToDbOverride("home"));
  }
  if (els.saveAwayOverrideBtn) {
    els.saveAwayOverrideBtn.addEventListener("click", () => saveSideCardToDbOverride("away"));
  }

  function exportFullBackupJson() {
    const todayStr = getIctDateString();
    try {
      localStorage.setItem(BACKUP_META_KEY, todayStr);
    } catch {}
    refreshSettingsDbMeta();
    const payload = {
      app: "CornerAnalytics",
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      dbLastUpdated: D.LAST_UPDATED || "2026-12-26",
      prefs: loadPrefs(),
      evMode: evCheckMode,
      cotwPrefs: { hidden: cotwHidden, tabMode: cotwTabMode },
      activeLeagues: Array.from(activeFixtureLeagues),
      excludedLeagues: Array.from(excludedFixtureLeagues),
      dbOverrides: loadDbOverrides(),
      past: loadPastStore(),
      logs: loadLogs(),
      deletedPastTombstones: loadTombstoneMap(TOMBSTONE_PAST_KEY),
      deletedLogTombstones: loadTombstoneMap(TOMBSTONE_LOGS_KEY),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `corner_analytics_backup_${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importFullBackupJson(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || "{}"));
        if (!data || typeof data !== "object") return;
        if (data.prefs && typeof data.prefs === "object") {
          localStorage.setItem(PREFS_KEY, JSON.stringify(data.prefs));
          const sp = data.prefs;
          if (sp.oddsFormat && els.oddsFormat && ["hk", "decimal", "malay"].includes(sp.oddsFormat)) els.oddsFormat.value = sp.oddsFormat;
          if (sp.bankroll && els.bankroll) els.bankroll.value = sp.bankroll;
          if (sp.blendMode && els.blendMode && ["blend", "multiplicative", "simple"].includes(sp.blendMode)) els.blendMode.value = sp.blendMode;
          if (sp.distMode && els.distMode) els.distMode.value = sp.distMode;
          if (sp.varMultiplier && els.varMultiplier) els.varMultiplier.value = sp.varMultiplier;
          if (sp.recentWeight !== undefined && els.recentWeight) els.recentWeight.value = String(sp.recentWeight);
          if (sp.fhShare && els.fhShare) els.fhShare.value = sp.fhShare;
          activeScanLine = 9.5;
          if (typeof sp.hidePass === "boolean") {
            hidePass = sp.hidePass;
            if (els.hidePassBtn) els.hidePassBtn.classList.toggle("btn-toggle-active", hidePass);
          }
          if (typeof sp.hideEstimated === "boolean") {
            hideEstimated = sp.hideEstimated;
            if (els.hideEstimatedBtn) els.hideEstimatedBtn.classList.toggle("btn-toggle-active", hideEstimated);
          }
        }
        if (Array.isArray(data.activeLeagues)) {
          activeFixtureLeagues = new Set(data.activeLeagues.filter((id) => Boolean(D.LEAGUES && D.LEAGUES[id])));
        }
        if (Array.isArray(data.excludedLeagues)) {
          excludedFixtureLeagues = new Set(data.excludedLeagues.filter((id) => Boolean(D.LEAGUES && D.LEAGUES[id])));
        }
        saveLeagueFilter();
        if (data.dbOverrides && typeof data.dbOverrides === "object") {
          saveDbOverrides({
            leagues: data.dbOverrides.leagues || {},
            teams: data.dbOverrides.teams || {},
          });
        }
        if (data.past && typeof data.past === "object" && data.past.entries) {
          savePastStore(data.past);
        }
        if (Array.isArray(data.logs)) {
          saveLogs(data.logs);
        }
        syncOddsFormatTag();
        syncScanLineUI();
        populateDbEditorLeagues();
        refreshAllAfterDbOverride();
        renderTracker();
        setSettingsDrawerOpen(true);
      } catch {}
    };
    reader.readAsText(file);
  }

  function setSettingsDrawerOpen(open) {
    if (!settingsDrawer) return;
    if (open) {
      const sBank = document.getElementById("settingsBankroll");
      const sBlend = document.getElementById("settingsBlendMode");
      const sDist = document.getElementById("settingsDistMode");
      const sVar = document.getElementById("settingsVarMultiplier");
      const sRw = document.getElementById("settingsRecentWeight");
      const sFh = document.getElementById("settingsFhShare");
      if (sBank && els.bankroll) sBank.value = els.bankroll.value;
      if (sBlend && els.blendMode) sBlend.value = els.blendMode.value;
      if (sDist && els.distMode) sDist.value = els.distMode.value;
      if (sVar && els.varMultiplier) sVar.value = els.varMultiplier.value;
      if (sRw && els.recentWeight) sRw.value = els.recentWeight.value;
      if (sFh && els.fhShare) sFh.value = els.fhShare.value;
      refreshSettingsDbMeta();
      populateDbEditorLeagues();
      if (settingsBackdrop) settingsBackdrop.style.display = "block";
      settingsDrawer.style.display = "flex";
    } else {
      if (settingsBackdrop) settingsBackdrop.style.display = "none";
      settingsDrawer.style.display = "none";
    }
  }

  if (openSettingsBtn && settingsDrawer) {
    const sBank = document.getElementById("settingsBankroll");
    const sBlend = document.getElementById("settingsBlendMode");
    const sDist = document.getElementById("settingsDistMode");
    const sVar = document.getElementById("settingsVarMultiplier");
    const sRw = document.getElementById("settingsRecentWeight");
    const sFh = document.getElementById("settingsFhShare");
    const sExportJson = document.getElementById("settingsExportJsonBtn");
    const sImportJson = document.getElementById("settingsImportJsonInput");
    const sExport = document.getElementById("settingsExportCsvBtn");
    const sImport = document.getElementById("settingsImportCsvInput");
    const sReset = document.getElementById("settingsResetPrefsBtn");
    const sClear = document.getElementById("settingsClearLogBtn");

    openSettingsBtn.addEventListener("click", () => setSettingsDrawerOpen(true));
    if (closeSettingsBtn) closeSettingsBtn.addEventListener("click", () => setSettingsDrawerOpen(false));
    if (settingsBackdrop) settingsBackdrop.addEventListener("click", () => setSettingsDrawerOpen(false));

    function bindSettingsSync(ctrl, targetEl) {
      if (!ctrl || !targetEl || ctrl === targetEl) return;
      ctrl.addEventListener("change", () => {
        targetEl.value = ctrl.value;
        targetEl.dispatchEvent(new Event("change", { bubbles: true }));
        targetEl.dispatchEvent(new Event("input", { bubbles: true }));
      });
    }
    bindSettingsSync(sBank, els.bankroll);
    bindSettingsSync(sBlend, els.blendMode);
    bindSettingsSync(sDist, els.distMode);
    bindSettingsSync(sVar, els.varMultiplier);
    bindSettingsSync(sRw, els.recentWeight);
    bindSettingsSync(sFh, els.fhShare);

    if (toggleDbEditorBtn && dbEditorBox) {
      toggleDbEditorBtn.addEventListener("click", () => {
        const isOpen = dbEditorBox.style.display === "none";
        dbEditorBox.style.display = isOpen ? "flex" : "none";
        toggleDbEditorBtn.textContent = isOpen ? "Edit Team / League Stats ▾" : "Edit Team / League Stats ▸";
        toggleDbEditorBtn.classList.toggle("btn-toggle-active", isOpen);
        if (isOpen) populateDbEditorLeagues();
      });
    }
    if (dbEditLeague) {
      dbEditLeague.addEventListener("change", syncDbEditorLeagueFields);
    }
    if (dbEditTeam) {
      dbEditTeam.addEventListener("change", syncDbEditorTeamFields);
    }
    if (dbSaveLeagueBtn && dbEditLeague) {
      dbSaveLeagueBtn.addEventListener("click", () => {
        const lid = dbEditLeague.value;
        if (!lid) return;
        const hAvg = Math.max(1, parseFloat(dbEditLgHome.value) || 5.5);
        const aAvg = Math.max(1, parseFloat(dbEditLgAway.value) || 4.5);
        const ov = loadDbOverrides();
        ov.leagues[lid] = {
          ...(ov.leagues[lid] || {}),
          lgHomeAvg: Number(hAvg.toFixed(2)),
          lgAwayAvg: Number(aAvg.toFixed(2)),
        };
        saveDbOverrides(ov);
        flashButtonSaved(dbSaveLeagueBtn, "Save League Avg");
        refreshAllAfterDbOverride();
      });
    }
    if (dbSaveTeamBtn && dbEditTeam) {
      dbSaveTeamBtn.addEventListener("click", () => {
        if (!dbEditTeam.value) return;
        const [srcLid, ...rest] = dbEditTeam.value.split("::");
        const tName = rest.join("::");
        const hF = Math.max(0, parseFloat(dbEditHomeFor.value) || 0);
        const hA = Math.max(0, parseFloat(dbEditHomeAgn.value) || 0);
        const aF = Math.max(0, parseFloat(dbEditAwayFor.value) || 0);
        const aA = Math.max(0, parseFloat(dbEditAwayAgn.value) || 0);
        const rF = dbEditRecFor && dbEditRecFor.value.trim() !== "" ? Math.max(0, parseFloat(dbEditRecFor.value) || 0) : null;
        const rA = dbEditRecAgn && dbEditRecAgn.value.trim() !== "" ? Math.max(0, parseFloat(dbEditRecAgn.value) || 0) : null;
        const verified = Boolean(dbEditVerified && dbEditVerified.checked);

        const ov = loadDbOverrides();
        const key = `${srcLid}::${tName}`;
        const entry = {
          forAvg: Number(((hF + aF) / 2).toFixed(2)),
          againstAvg: Number(((hA + aA) / 2).toFixed(2)),
          homeFor: Number(hF.toFixed(2)),
          homeAgainst: Number(hA.toFixed(2)),
          awayFor: Number(aF.toFixed(2)),
          awayAgainst: Number(aA.toFixed(2)),
          verified,
        };
        if (rF !== null) entry.recentFor = Number(rF.toFixed(2));
        if (rA !== null) entry.recentAgainst = Number(rA.toFixed(2));
        ov.teams[key] = entry;
        saveDbOverrides(ov);
        flashButtonSaved(dbSaveTeamBtn, "Save Team");
        syncDbEditorLeagueFields();
        refreshAllAfterDbOverride();
      });
    }
    if (dbResetOverridesBtn) {
      let ovClearArmed = false;
      let ovClearTimer = null;
      dbResetOverridesBtn.addEventListener("click", () => {
        const cnt = countDbOverrides();
        if (cnt === 0) return;
        if (!ovClearArmed) {
          ovClearArmed = true;
          dbResetOverridesBtn.classList.add("btn-danger-armed");
          dbResetOverridesBtn.textContent = `Confirm (${cnt})?`;
          if (ovClearTimer) clearTimeout(ovClearTimer);
          ovClearTimer = setTimeout(() => {
            ovClearArmed = false;
            dbResetOverridesBtn.classList.remove("btn-danger-armed");
            dbResetOverridesBtn.textContent = "Clear Overrides";
          }, 3500);
          return;
        }
        ovClearArmed = false;
        if (ovClearTimer) clearTimeout(ovClearTimer);
        dbResetOverridesBtn.classList.remove("btn-danger-armed");
        dbResetOverridesBtn.textContent = "Clear Overrides";
        localStorage.removeItem(DB_OVERRIDE_KEY);
        refreshSettingsDbMeta();
        syncDbEditorLeagueFields();
        refreshAllAfterDbOverride();
      });
    }

    if (sExportJson) {
      sExportJson.addEventListener("click", exportFullBackupJson);
    }
    if (sImportJson) {
      sImportJson.addEventListener("change", (e) => {
        const f = e.target.files && e.target.files[0];
        if (f) importFullBackupJson(f);
        e.target.value = "";
      });
    }
    if (sExport && els.exportCsvBtn) {
      sExport.addEventListener("click", () => els.exportCsvBtn.click());
    }
    if (sImport) {
      sImport.addEventListener("change", (e) => {
        const f = e.target.files && e.target.files[0];
        if (f) importCSV(f);
        e.target.value = "";
      });
    }
    if (sReset) {
      sReset.addEventListener("click", () => {
        if (els.oddsFormat) els.oddsFormat.value = "hk";
        if (els.bankroll) els.bankroll.value = "300";
        if (els.blendMode) els.blendMode.value = "blend";
        if (els.distMode) els.distMode.value = "negbin";
        if (els.varMultiplier) els.varMultiplier.value = "1.20";
        if (els.recentWeight) els.recentWeight.value = "0.35";
        if (els.fhShare) els.fhShare.value = "46";
        activeScanLine = 9.5;
        savePrefs();
        syncScanLineUI();
        setSettingsDrawerOpen(true);
        syncOddsFormatTag();
        recalculate();
        renderFixtures();
        renderPast();
      });
    }
    if (sClear) {
      let sClearArmed = false;
      let sClearTimer = null;
      sClear.addEventListener("click", () => {
        const logs = loadLogs();
        if (logs.length === 0) return;
        if (!sClearArmed) {
          sClearArmed = true;
          sClear.classList.add("btn-danger-armed");
          sClear.textContent = `Confirm (${logs.length})?`;
          if (sClearTimer) clearTimeout(sClearTimer);
          sClearTimer = setTimeout(() => {
            sClearArmed = false;
            sClear.classList.remove("btn-danger-armed");
            sClear.textContent = "Clear Ledger";
          }, 3500);
          return;
        }
        sClearArmed = false;
        if (sClearTimer) clearTimeout(sClearTimer);
        sClear.classList.remove("btn-danger-armed");
        sClear.textContent = "Clear Ledger";
        localStorage.removeItem(STORAGE_KEY);
        refreshSettingsDbMeta();
        renderTracker();
      });
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const pn = document.getElementById("patchNotesBackdrop");
    if (pn && pn.style.display !== "none") {
      setPatchNotesOpen(false);
      return;
    }
    if (settingsDrawer && settingsDrawer.style.display !== "none") {
      setSettingsDrawerOpen(false);
      return;
    }
    if (els.datePickerPopup && els.datePickerPopup.style.display !== "none") {
      setDatePickerOpen(false);
      return;
    }
    const lm = document.getElementById("leagueModalBackdrop");
    if (lm && lm.style.display !== "none") {
      setLeagueModalOpen(false);
      return;
    }
    if (statsDrawerOpen) {
      setStatsDrawerOpen(false);
      return;
    }
    if (clearLogArmed) disarmClearLogBtn();
    if (clearPastArmed) disarmClearPastBtn();
  });

  // Past section event listeners
  if (els.togglePastLeagueBtn) {
    els.togglePastLeagueBtn.addEventListener("click", () => {
      pastLeagueBreakdownOpen = !pastLeagueBreakdownOpen;
      renderPast();
    });
  }
  if (els.pastLeagueGrid) {
    els.pastLeagueGrid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-past-lgcard]");
      if (!card || !card.dataset.pastLgcard) return;
      const clickedLid = card.dataset.pastLgcard;
      activePastLeague = activePastLeague === clickedLid ? "all" : clickedLid;
      if (els.pastLeagueFilter) {
        els.pastLeagueFilter.value = activePastLeague;
      }
      renderPast();
    });
  }

  if (els.pastScopeSlicer) {
    els.pastScopeSlicer.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill-btn");
      if (!btn || !btn.dataset.pastscope) return;
      activePastScope = btn.dataset.pastscope;
      els.pastScopeSlicer.querySelectorAll(".pill-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.pastscope === activePastScope);
      });
      renderPast();
    });
  }

  if (els.pastFilterSlicer) {
    els.pastFilterSlicer.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill-btn");
      if (!btn || !btn.dataset.pastfilter) return;
      activePastFilter = btn.dataset.pastfilter;
      els.pastFilterSlicer.querySelectorAll(".pill-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.pastfilter === activePastFilter);
      });
      renderPast();
    });
  }

  if (els.pastLeagueFilter) {
    els.pastLeagueFilter.addEventListener("change", () => {
      activePastLeague = els.pastLeagueFilter.value || "all";
      renderPast();
    });
  }

  if (els.pastSearch) {
    els.pastSearch.addEventListener("input", renderPast);
  }

  if (els.toggleAddPastBtn && els.pastAddBox) {
    els.toggleAddPastBtn.addEventListener("click", () => {
      const open = els.pastAddBox.style.display === "none";
      els.pastAddBox.style.display = open ? "" : "none";
      els.toggleAddPastBtn.classList.toggle("btn-toggle-active", open);
    });
  }

  if (els.pastAddLeague) {
    els.pastAddLeague.addEventListener("change", syncPastAddTeamOptions);
  }

  if (els.pastAddSubmitBtn) {
    els.pastAddSubmitBtn.addEventListener("click", () => {
      const lid = els.pastAddLeague ? els.pastAddLeague.value : "epl";
      const home = els.pastAddHome ? els.pastAddHome.value : "";
      const away = els.pastAddAway ? els.pastAddAway.value : "";
      if (!home || !away || home === away) return;
      const dateIso = (els.pastAddDate && els.pastAddDate.value) || getIctDateString();
      const rawAct = els.pastAddActual ? els.pastAddActual.value.trim() : "";
      const hasAct = rawAct !== "" && hasValidActualCorners(rawAct);
      const actNum = hasAct ? Math.min(40, Math.max(0, Math.round(Number(rawAct)))) : null;
      const id = `custom_${dateIso}_${lid}_${home.slice(0, 4)}_${away.slice(0, 4)}_${Date.now().toString(36)}`
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "");
      const customFx = {
        id,
        league: lid,
        dateGroup: dateIso,
        thaiDate: formatShortDateFromIso(dateIso),
        thaiTime: "FT",
        kickoffISO: `${dateIso}T00:00:00+07:00`,
        home,
        away,
      };
      const row = computeFixtureRow(customFx, readState(), activeScanLine);
      const store = loadPastStore();
      store.entries[id] = {
        ...customFx,
        actualCorners: actNum,
        isCustom: true,
        savedLambda: row ? Number(row.totalLambda.toFixed(2)) : 9.5,
        savedOver95: row ? Number(row.signal.pLineOver.toFixed(4)) : 0.5,
        updatedAt: new Date().toISOString(),
      };
      clearDeletedPastTombstone(id, customFx);
      savePastStore(store);
      if (els.pastAddActual) els.pastAddActual.value = "";
      renderPast();
    });
  }

  function wirePastContainerEvents(container) {
    if (!container) return;
    container.addEventListener("keydown", (e) => {
      if (!e.target.classList.contains("past-actual-input")) return;
      if (e.key !== "Enter" && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const inputs = Array.from(container.querySelectorAll(".past-actual-input"));
      const idx = inputs.indexOf(e.target);
      if (idx === -1) return;
      const nextIdx = e.key === "ArrowUp" ? idx - 1 : idx + 1;
      if (inputs[nextIdx]) {
        inputs[nextIdx].focus();
        inputs[nextIdx].select();
      }
    });
    container.addEventListener("input", (e) => {
      if (e.target.classList.contains("past-actual-input")) {
        handlePastActualInput(e.target.dataset.pastId, e.target.value, e.target);
      }
    });
    container.addEventListener("change", (e) => {
      if (e.target.classList.contains("past-actual-input")) {
        const raw = e.target.value.trim();
        if (raw !== "") {
          const clamped = Math.min(40, Math.max(0, Math.round(Number(raw) || 0)));
          e.target.value = String(clamped);
        }
        handlePastActualInput(e.target.dataset.pastId, e.target.value, e.target);
        if (activePastFilter === "graded" || activePastFilter === "pending") {
          renderPast();
        }
      }
    });
    container.addEventListener("click", (e) => {
      const delBtn = e.target.closest("[data-past-del]");
      if (delBtn && delBtn.dataset.pastDel) {
        const delId = delBtn.dataset.pastDel;
        const store = loadPastStore();
        const schedFx = (D.UPCOMING_FIXTURES || []).find((f) => f.id === delId);
        const refFx = schedFx || store.entries[delId] || null;
        recordDeletedPastTombstone(delId, refFx);
        delete store.entries[delId];
        if (refFx) {
          const targetDedup = buildPastMatchDedupKey(refFx);
          if (targetDedup) {
            Object.keys(store.entries).forEach((k) => {
              if (buildPastMatchDedupKey(store.entries[k]) === targetDedup) {
                delete store.entries[k];
              }
            });
          }
        }
        savePastStore(store);
        removePastDeltaHash(delId);
        recomputePastCalibrationModel();
        populateTeamDropdowns();
        if (activeFixtureId) loadFixture(activeFixtureId, false);
        else recalculate();
        renderFixtures();
        renderPast();
        deletePastRowFromSheet(delId, refFx);
        return;
      }
      const openBtn = e.target.closest("[data-past-open]");
      if (openBtn && openBtn.dataset.pastOpen) {
        const fxId = openBtn.dataset.pastOpen;
        const schedHit = (D.UPCOMING_FIXTURES || []).find((f) => f.id === fxId);
        if (schedHit) {
          loadFixture(fxId, true);
          setActivePageTab("analysis", true);
        } else {
          const store = loadPastStore();
          const saved = store.entries[fxId];
          if (saved) {
            const hFound = findTeamRecord(saved.league, saved.home);
            const aFound = findTeamRecord(saved.league, saved.away);
            if (hFound) applyTeamToSide("home", `${hFound.sourceLeagueId}::${hFound.team.name}`);
            if (aFound) applyTeamToSide("away", `${aFound.sourceLeagueId}::${aFound.team.name}`);
            setActivePageTab("analysis", true);
          }
        }
      }
    });
  }
  wirePastContainerEvents(els.pastBody);
  wirePastContainerEvents(els.pastCards);

  if (els.exportPastCsvBtn) {
    els.exportPastCsvBtn.addEventListener("click", exportPastCSV);
  }
  if (els.importPastCsvInput) {
    els.importPastCsvInput.addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) importPastCSV(f);
      e.target.value = "";
    });
  }
  if (els.clearPastBtn) {
    els.clearPastBtn.addEventListener("click", () => {
      const store = loadPastStore();
      const count = Object.keys(store.entries || {}).length;
      if (count === 0) return;
      if (!clearPastArmed) {
        clearPastArmed = true;
        els.clearPastBtn.classList.add("btn-danger-armed");
        els.clearPastBtn.textContent = `Confirm (${count})?`;
        if (clearPastTimer) clearTimeout(clearPastTimer);
        clearPastTimer = setTimeout(disarmClearPastBtn, 3500);
        return;
      }
      disarmClearPastBtn();
      localStorage.removeItem(PAST_STORAGE_KEY);
      recomputePastCalibrationModel();
      populateTeamDropdowns();
      if (activeFixtureId) loadFixture(activeFixtureId, false);
      else recalculate();
      renderFixtures();
      refreshSettingsDbMeta();
      renderPast();
    });
  }


  // --- v85.6 API-First Schedule Sync & Smart Paste (Apps Script Integration) ---
  const API_LEAGUE_MAP = {
    premier_league: "epl",
    epl: "epl",
    championship: "championship",
    bundesliga: "bundesliga",
    bundesliga2: "bundesliga2",
    la_liga: "laliga",
    laliga: "laliga",
    serie_a: "seriea",
    seriea: "seriea",
    ligue_1: "ligue1",
    ligue1: "ligue1",
    eredivisie: "eredivisie",
    primeira_liga: "ligaportugal",
    ligaportugal: "ligaportugal",
    champions_league: "ucl",
    ucl: "ucl",
    europa_league: "uel",
    uel: "uel",
    conference_league: "uecl",
    uecl: "uecl",
    fa_cup: "facup",
    facup: "facup",
    efl_cup: "eflcup",
    eflcup: "eflcup",
    dfb_pokal: "dfbpokal",
    dfbpokal: "dfbpokal",
    copa_del_rey: "copadelrey",
    copadelrey: "copadelrey",
    coppa_italia: "coppaitalia",
    coppaitalia: "coppaitalia",
    coupe_de_france: "coupedefrance",
    coupedefrance: "coupedefrance",
    segunda: "segunda",
    segunda_division: "segunda",
    j1: "j1",
    j1_league: "j1",
    aleague: "aleague",
    a_league: "aleague",
    a_league_men: "aleague",
    saudi: "saudi",
    saudi_pro_league: "saudi",
    brazil_serie_a: "brazil_serie_a",
    proleague: "proleague",
    pro_league: "proleague",
    jupiler_pro_league: "proleague",
    superlig: "superlig",
    super_lig: "superlig",
    swiss: "swiss",
    swiss_super_league: "swiss",
    eliteserien: "eliteserien",
    allsvenskan: "allsvenskan",
    superliga: "superliga",
  };

  const BUNDLED_FIXTURES_BACKUP = Array.isArray(D.UPCOMING_FIXTURES) ? D.UPCOMING_FIXTURES.slice() : [];
  let apiSyncInFlight = false;
  let syncToastTimer = null;

  function mapApiLeagueId(rawLeague) {
    const key = String(rawLeague || "").toLowerCase().trim().replace(/[\s-]+/g, "_");
    return API_LEAGUE_MAP[key] || (D.LEAGUES[key] ? key : "epl");
  }

  function normalizeApiFixtureRow(r, idx) {
    if (!r || typeof r !== "object") return { id: `invalid_${idx}`, league: "epl", home: "", away: "" };
    const lgId = mapApiLeagueId(r.league);
    const id = String(r.id || `fd_${lgId}_${idx}`);
    let dg = String(r.dateGroup || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dg)) {
      const refD = new Date(dg || String(r.kickoffISO || ""));
      dg = !Number.isNaN(refD.getTime()) ? getIctDateString(refD.getTime()) : dg.slice(0, 10);
    }
    let tm = String(r.thaiTime || "").trim();
    const tmMatch = tm.match(/^(\d{1,2}):(\d{2})/);
    if (tmMatch) {
      tm = `${tmMatch[1].padStart(2, "0")}:${tmMatch[2]}`;
    } else {
      const refT = new Date(tm || String(r.kickoffISO || ""));
      tm = !Number.isNaN(refT.getTime())
        ? new Date(refT.getTime() + 7 * 3600 * 1000).toISOString().slice(11, 16)
        : "20:00";
    }
    let iso = String(r.kickoffISO || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}T/.test(iso)) {
      iso = dg ? `${dg}T${tm}:00+07:00` : "";
    }
    let thDate = String(r.thaiDate || "").trim();
    if (!/^\d{2}\/\d{2}/.test(thDate)) {
      thDate = formatShortDateFromIso(dg);
    }
    return {
      id,
      league: lgId,
      dateGroup: dg,
      thaiDate: thDate,
      thaiTime: tm,
      kickoffISO: iso,
      home: String(r.home || "").trim(),
      away: String(r.away || "").trim(),
      source: String(
        r.source ||
          (id.startsWith("manual_")
            ? "manual"
            : id.startsWith("apifb_")
            ? "apifb"
            : id.startsWith("oldb_")
            ? "oldb"
            : "fd")
      ),
    };
  }

  function showSyncToast(msg, tone = "info", autoHideMs = 4200) {
    let toast = document.getElementById("apiSyncToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "apiSyncToast";
      toast.className = "api-sync-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.className = `api-sync-toast is-visible toast-${tone}`;
    toast.textContent = msg;
    if (syncToastTimer) clearTimeout(syncToastTimer);
    if (autoHideMs > 0) {
      syncToastTimer = setTimeout(() => {
        toast.classList.remove("is-visible");
      }, autoHideMs);
    }
  }

  function setApiStatusUi(msg, tone = "") {
    const el1 = document.getElementById("settingsApiStatus");
    const el2 = document.getElementById("fixturesSyncHint");
    if (el1) el1.textContent = msg;
    if (el2) el2.textContent = msg;
    if (tone) {
      showSyncToast(msg, tone, tone === "loading" ? 0 : 4800);
    }
  }

  function setSmartSyncButtonState(state, labelText) {
    const btn = document.getElementById("smartSyncBtn");
    if (!btn) return;
    const iconSpan = btn.querySelector("span[aria-hidden='true']");
    const labelSpan = btn.querySelector(".settings-gear-label");
    btn.disabled = state === "loading";
    btn.classList.toggle("is-syncing", state === "loading");
    btn.classList.toggle("is-sync-ok", state === "ok");
    btn.classList.toggle("is-sync-err", state === "error");
    if (iconSpan) {
      iconSpan.innerHTML = state === "ok" ? "&#10003;" : state === "error" ? "!" : "&#8635;";
    }
    if (labelSpan) {
      labelSpan.textContent = labelText || "Smart Sync";
    }
    if (state === "ok" || state === "error") {
      setTimeout(() => {
        if (!apiSyncInFlight) {
          btn.classList.remove("is-sync-ok", "is-sync-err");
          if (iconSpan) iconSpan.innerHTML = "&#8635;";
          if (labelSpan) labelSpan.textContent = "Smart Sync";
        }
      }, 2600);
    }
  }

  function applyApiFixturesToApp(rawList, statusMsg, preserveRecentFinished = true) {
    const mapped = (rawList || []).map(normalizeApiFixtureRow).filter((f) => f.home && f.away);
    const incomingIds = new Set(mapped.map((f) => f.id));

    if (preserveRecentFinished && Array.isArray(D.UPCOMING_FIXTURES)) {
      const nowMs = Date.now();
      const minKeepMs = nowMs - 14 * 24 * 3600 * 1000;
      D.UPCOMING_FIXTURES.forEach((oldFx) => {
        if (!oldFx || !oldFx.id || incomingIds.has(oldFx.id)) return;
        const kMs = oldFx.kickoffISO ? new Date(oldFx.kickoffISO).getTime() : NaN;
        if (Number.isFinite(kMs) && kMs >= minKeepMs && nowMs > kMs + 120 * 60 * 1000) {
          mapped.push(oldFx);
          incomingIds.add(oldFx.id);
        }
      });
    }

    D.UPCOMING_FIXTURES = mapped;
    try {
      localStorage.setItem(API_CACHE_KEY, JSON.stringify(mapped));
    } catch {}

    const prevId = activeFixtureId;
    syncLeaguePillsUI();
    renderDateSlicerPills();
    renderFixtures();
    renderPast();

    if (mapped.length > 0) {
      const keepExisting = prevId && mapped.some((f) => f.id === prevId);
      if (!keepExisting) {
        loadFixture("", true);
      }
    }
    if (statusMsg) setApiStatusUi(statusMsg, "ok");
  }

  function getSavedApiUrl() {
    const inputEl = document.getElementById("settingsApiUrl");
    let saved = "";
    try {
      saved = (localStorage.getItem(API_URL_KEY) || "").trim();
    } catch {}
    const typed = inputEl ? inputEl.value.trim() : "";
    if (typed && typed !== saved) {
      try {
        localStorage.setItem(API_URL_KEY, typed);
      } catch {}
      return typed;
    }
    return saved;
  }

  function validateWebAppUrl(url) {
    if (!url) {
      return "Apps Script Web App URL (/exec) is not configured in Settings.";
    }
    if (url.includes("docs.google.com/spreadsheets")) {
      return "The URL is a Google Sheets link — please use the Web App URL ending in /exec from Apps Script Deploy.";
    }
    if (url.endsWith("/dev") || url.includes("/dev?")) {
      return "/dev URLs cannot be called cross-origin — please use the /exec URL from Manage deployments.";
    }
    return "";
  }

  async function syncFromApiWebApp(action = "smartSync", force = false) {
    if (apiSyncInFlight) return;
    const apiUrl = getSavedApiUrl();
    const urlErr = validateWebAppUrl(apiUrl);
    if (urlErr) {
      setApiStatusUi(urlErr, "error");
      setSettingsDrawerOpen(true);
      document.getElementById("settingsApiUrl")?.focus();
      return;
    }
    const isForceApi = Boolean(force) || action === "sync" || action === "forceSync" || action === "resetSync";
    apiSyncInFlight = true;
    setSmartSyncButtonState("loading", isForceApi ? "API Sync..." : "Sheet Sync...");
    setApiStatusUi(isForceApi ? " API..." : "Running 2-way sync with Google Sheets (0 API quota)...", "loading");
    try {
      const sep = apiUrl.includes("?") ? "&" : "?";
      let res;
      if (action === "smartSync" && !isForceApi) {
        const allPastRows = typeof buildPastSheetPayloadRows === "function" ? buildPastSheetPayloadRows(null, false) : [];
        const allLogsRows = typeof ensurePermanentLogIds === "function" ? ensurePermanentLogIds() : loadLogs();
        const deltaMeta = loadDeltaSyncMeta();
        const hasPrevBaseline = Object.keys(deltaMeta.logHashes).length > 0 || Object.keys(deltaMeta.pastHashes).length > 0;
        const pastDelta = getChangedDeltaRows(allPastRows, "id", ["actualCorners", "result", "expLambda", "fairLine", "modelSide", "modelProbPct"], deltaMeta.pastHashes);
        const logsDelta = getChangedDeltaRows(allLogsRows, "logId", ["result", "stake", "odds", "evPct", "note", "updatedAt"], deltaMeta.logHashes);
        const localPastPayload = hasPrevBaseline ? pastDelta.changed : allPastRows;
        const localLogsPayload = hasPrevBaseline ? logsDelta.changed : allLogsRows;
        res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "smartSync",
            force: false,
            delta: hasPrevBaseline,
            pastRows: localPastPayload,
            matchLogs: localLogsPayload,
            deletedPastIds: Object.keys(loadTombstoneMap(TOMBSTONE_PAST_KEY)),
            deletedLogIds: Object.keys(loadTombstoneMap(TOMBSTONE_LOGS_KEY)),
          }),
          redirect: "follow",
        });
        commitDeltaSyncMeta(logsDelta.nextHashes, pastDelta.nextHashes);
      } else {
        const reqUrl = `${apiUrl}${sep}action=${encodeURIComponent(action)}${isForceApi ? "&force=1" : ""}&_ts=${Date.now()}`;
        res = await fetch(reqUrl, { method: "GET", redirect: "follow" });
      }
      const rawText = await res.text();
      let data;
      try { data = JSON.parse(rawText); } catch {
        throw new Error(rawText.includes("accounts.google.com") ? "Apps Script permission error (set Who has access to Anyone)" : "Response is not valid JSON");
      }
      if (!data || !data.ok) throw new Error((data && data.error) || "API returned an error");
      let fixturesList = Array.isArray(data.fixtures) ? data.fixtures : null;
      if (!fixturesList) {
        const res2 = await fetch(`${apiUrl}${sep}action=fixtures&_ts=${Date.now()}`, { method: "GET", redirect: "follow" });
        const data2 = await res2.json();
        if (data2 && data2.ok && Array.isArray(data2.fixtures)) fixturesList = data2.fixtures;
      }
      if (!Array.isArray(fixturesList)) throw new Error("No fixtures found");
      const apiCnt = fixturesList.filter((x) => !String(x.id || "").startsWith("manual_")).length;
      const manCnt = fixturesList.length - apiCnt;
      if (Array.isArray(data.deletedPastIds) && data.deletedPastIds.length > 0) mergeRemoteDeletedPastIds(data.deletedPastIds);
      if (Array.isArray(data.pastRows) && data.pastRows.length > 0) mergeRemotePastRows(data.pastRows, true);
      if (Array.isArray(data.matchLogs) && data.matchLogs.length > 0) mergeRemoteMatchLogs(data.matchLogs);
      const apiStampMs = Number(data.lastApiSyncMs || data.lastSyncMs || 0);
      const apiTimeNote = apiStampMs > 0 ? ` · Last API ${new Date(apiStampMs + 7 * 3600 * 1000).toISOString().slice(11, 16)}` : "";
      const modeLabel = data.sheetOnly
        ? `Sheet Sync (${data.version || APP_VERSION}): ${fixturesList.length} matches (0 API quota${apiTimeNote})`
        : `Live API Sync (${data.version || APP_VERSION}): ${fixturesList.length} matches (API: ${apiCnt} · Manual: ${manCnt})`;
      applyApiFixturesToApp(fixturesList, modeLabel, action !== "resetSync");
      const nowSyncMs = Number(data.lastSyncMs || Date.now());
      const freshApiMs = data.sheetOnly ? null : Number(data.lastApiSyncMs || data.lastSyncMs || Date.now());
      updateLastSyncBadge(nowSyncMs, freshApiMs);
      setSmartSyncButtonState("ok", data.sheetOnly ? `Sheet (${fixturesList.length})` : `API (${fixturesList.length})`);
      if (data && data.version) checkBackendVersionHandshake(data.version);
      if (data.sheetOnly) {
        setApiHealthBadge("ok", "API: Sheet-Only", "0 external API calls spent on this sync");
      } else {
        const apifbCnt = fixturesList.filter((x) => String(x.id || "").startsWith("apifb_")).length;
        setApiHealthBadge(apifbCnt > 0 ? "ok" : "warn", apifbCnt > 0 ? `API: OK (${apifbCnt} FB+)` : "API: No Extra", "Live API sync completed");
      }
    } catch (err) {
      setApiStatusUi(`Sync failed: ${err && err.message ? err.message : err}`, "error");
      setSmartSyncButtonState("error", "Sync Error");
      setApiHealthBadge("err", "API: Error", msg);
    } finally {
      apiSyncInFlight = false;
    }
  }

  function parseSmartPasteLines(rawText) {
    const lines = String(rawText || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const nowYear = new Date().getFullYear();
    const out = [];
    lines.forEach((line, idx) => {
      const parts = line.split("|").map((p) => p.trim());
      if (parts.length < 2) return;
      const dtPart = parts[0];
      const lgPart = parts.length >= 3 ? parts[1] : "epl";
      const matchPart = parts.length >= 3 ? parts[2] : parts[1];
      const teams = matchPart.split(/\s+vs\.?\s+|\s+-\s+/i);
      if (teams.length < 2) return;
      const mDt = dtPart.match(/(\d{1,2})\/(\d{1,2})\s+(\d{1,2}:\d{2})/);
      const dd = mDt ? mDt[1].padStart(2, "0") : "01";
      const mm = mDt ? mDt[2].padStart(2, "0") : "01";
      const hhmm = mDt ? mDt[3].padStart(5, "0") : "20:00";
      const dg = `${nowYear}-${mm}-${dd}`;
      out.push({
        id: `manual_${Date.now()}_${idx}`,
        league: mapApiLeagueId(lgPart),
        dateGroup: dg,
        thaiDate: `${dd}/${mm}`,
        thaiTime: hhmm,
        kickoffISO: `${dg}T${hhmm}:00+07:00`,
        home: teams[0].trim(),
        away: teams[1].trim(),
        source: "manual",
      });
    });
    return out;
  }

  const smartSyncBtn = document.getElementById("smartSyncBtn");
  const settingsApiUrl = document.getElementById("settingsApiUrl");
  const settingsSaveApiBtn = document.getElementById("settingsSaveApiBtn");
  const settingsForceApiBtn = document.getElementById("settingsForceApiBtn");
  const settingsResetApiBtn = document.getElementById("settingsResetApiBtn");
  const settingsClearApiCacheBtn = document.getElementById("settingsClearApiCacheBtn");
  const settingsSmartPaste = document.getElementById("settingsSmartPaste");
  const settingsPushManualBtn = document.getElementById("settingsPushManualBtn");

  if (settingsApiUrl) {
    try {
      settingsApiUrl.value = (localStorage.getItem(API_URL_KEY) || "").trim();
    } catch {}
    settingsApiUrl.addEventListener("change", () => {
      try {
        localStorage.setItem(API_URL_KEY, settingsApiUrl.value.trim());
      } catch {}
    });
  }

  if (smartSyncBtn) {
    smartSyncBtn.title = "Click for 2-way Google Sheets sync (0 API quota) · Shift+Click to force live API sync";
    smartSyncBtn.addEventListener("click", (e) => {
      syncFromApiWebApp(e.shiftKey ? "sync" : "smartSync", Boolean(e.shiftKey));
    });
  }
  if (settingsSaveApiBtn && settingsApiUrl) {
    settingsSaveApiBtn.addEventListener("click", () => {
      const url = settingsApiUrl.value.trim();
      try {
        localStorage.setItem(API_URL_KEY, url);
      } catch {}
      const urlErr = validateWebAppUrl(url);
      if (urlErr) {
        setApiStatusUi(urlErr, "error");
        return;
      }
      setSettingsDrawerOpen(false);
      syncFromApiWebApp("smartSync", false);
    });
  }
  if (settingsResetApiBtn) {
    settingsResetApiBtn.addEventListener("click", () => {
      const curFxCnt = (D.UPCOMING_FIXTURES || []).length;
      const curLogCnt = loadLogs().length;
      const curPastCnt = Object.keys(loadPastStore().entries || {}).length;
      if (!confirm(`Reset Fixtures_Schedule (${curFxCnt} rows) and fetch fresh live API fixtures? (Bet Ledger: ${curLogCnt}, Backtest: ${curPastCnt} kept)`)) return;
      try {
        localStorage.removeItem(API_CACHE_KEY);
      } catch {}
      setSettingsDrawerOpen(false);
      syncFromApiWebApp("resetSync", true);
    });
  }
  if (settingsClearApiCacheBtn) {
    settingsClearApiCacheBtn.addEventListener("click", () => {
      try {
        localStorage.removeItem(API_CACHE_KEY);
      } catch {}
      D.UPCOMING_FIXTURES = BUNDLED_FIXTURES_BACKUP.slice();
      syncLeaguePillsUI();
      renderDateSlicerPills();
      renderFixtures();
      renderPast();
      setApiStatusUi("Cleared local API cache (reverted to bundled backup fixtures).", "info");
    });
  }
  if (settingsPushManualBtn && settingsSmartPaste) {
    settingsPushManualBtn.addEventListener("click", async () => {
      const parsed = parseSmartPasteLines(settingsSmartPaste.value);
      if (!parsed.length) {
        setApiStatusUi("Invalid Smart Paste format (example: 26/12 22:00 | A-League | Sydney FC vs Macarthur FC).", "error");
        return;
      }
      const apiUrl = getSavedApiUrl();
      const urlErr = validateWebAppUrl(apiUrl);
      if (urlErr) {
        setApiStatusUi(urlErr, "error");
        return;
      }
      setApiStatusUi(`Pushing ${parsed.length} matches to sheet...`, "loading");
      try {
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action: "pushManual", fixtures: parsed }),
          redirect: "follow",
        });
        const data = await res.json();
        if (data && data.ok) {
          settingsSmartPaste.value = "";
          setSettingsDrawerOpen(false);
          if (Array.isArray(data.fixtures)) {
            applyApiFixturesToApp(data.fixtures, `Added manual fixtures (+${parsed.length} matches)`);
          } else {
            await syncFromApiWebApp("fixtures");
          }
        } else {
          setApiStatusUi("Push failed: " + ((data && data.error) || "Unknown error"), "error");
        }
      } catch (err) {
        setApiStatusUi("Push Error: " + err.message, "error");
      }
    });
  }

  try {
    const cachedApi = JSON.parse(localStorage.getItem(API_CACHE_KEY) || "null");
    if (Array.isArray(cachedApi) && cachedApi.length > 0) {
      const cleanCached = cachedApi.map(normalizeApiFixtureRow).filter((f) => f.home && f.away);
      if (cleanCached.length > 0) {
        D.UPCOMING_FIXTURES = cleanCached;
        setApiStatusUi(`API-First Cache: ${cleanCached.length} matches · press Smart Sync to refresh`);
      }
    }
  } catch {}

  // --- v85.6 Version Badge & Patch Log Modal ---
  const openPatchNotesBtn = document.getElementById("openPatchNotesBtn");
  const closePatchNotesBtn = document.getElementById("closePatchNotesBtn");
  const patchNotesBackdrop = document.getElementById("patchNotesBackdrop");
  const patchNotesList = document.getElementById("patchNotesList");
  const appVersionBadge = document.getElementById("appVersionBadge");
  const patchNotesSub = document.getElementById("patchNotesSub");

  if (appVersionBadge) appVersionBadge.textContent = APP_VERSION;
  if (patchNotesSub) patchNotesSub.textContent = `Current build: ${APP_VERSION} (Clean League Labels · Isolated Sheet-Tab Bugfix · Sheet-Only Smart Sync)`;

  function renderPatchNotes() {
    if (!patchNotesList) return;
    patchNotesList.innerHTML = PATCH_LOG.map((entry, idx) => {
      const latestCls = idx === 0 ? " is-latest" : "";
      const tagHtml = entry.tag ? ` <span class="group-count-pill">${escapeHtml(entry.tag)}</span>` : "";
      const lis = entry.items.map((it) => `<li>${it}</li>`).join("");
      return `
        <div class="patch-entry${latestCls}">
          <div class="patch-entry-head">
            <span class="patch-ver">${escapeHtml(entry.version)}${tagHtml}</span>
            <span class="patch-date">${escapeHtml(entry.date)}</span>
          </div>
          <ul class="patch-items">${lis}</ul>
        </div> `;
    }).join("");
  }

  function setPatchNotesOpen(open) {
    if (!patchNotesBackdrop) return;
    if (open) renderPatchNotes();
    patchNotesBackdrop.style.display = open ? "flex" : "none";
  }

  if (openPatchNotesBtn) {
    openPatchNotesBtn.addEventListener("click", () => setPatchNotesOpen(true));
  }
  if (closePatchNotesBtn) {
    closePatchNotesBtn.addEventListener("click", () => setPatchNotesOpen(false));
  }
  if (patchNotesBackdrop) {
    patchNotesBackdrop.addEventListener("click", (e) => {
      if (e.target && e.target.id === "patchNotesBackdrop") setPatchNotesOpen(false);
    });
  }


  // --- v85.8 Last Updated Badge, Bet Ledger <-> MatchLog, Backtest <-> Past_Backtest & Team/League Auto-Tune ---
  let pastPushDebounceTimer = null;

  function formatShortIctTime(ms) {
    const num = Number(ms || 0);
    if (!Number.isFinite(num) || num <= 0) return "-";
    const ictIso = new Date(num + 7 * 3600 * 1000).toISOString();
    const dd = ictIso.slice(8, 10);
    const mm = ictIso.slice(5, 7);
    const hhmm = ictIso.slice(11, 16);
    return `${hhmm} (${dd}/${mm})`;
  }

  function updateLastSyncBadge(sheetMs, apiMs = null) {
    const sNum = Number(sheetMs || Date.now());
    let aNum = 0;
    try {
      if (Number.isFinite(sNum) && sNum > 0) {
        localStorage.setItem(LAST_SYNC_MS_KEY, String(sNum));
      }
      if (apiMs !== null && apiMs !== undefined) {
        const parsedApi = Number(apiMs || 0);
        if (Number.isFinite(parsedApi) && parsedApi > 0) {
          localStorage.setItem(LAST_API_SYNC_MS_KEY, String(parsedApi));
          aNum = parsedApi;
        } else {
          aNum = Number(localStorage.getItem(LAST_API_SYNC_MS_KEY) || 0);
        }
      } else {
        aNum = Number(localStorage.getItem(LAST_API_SYNC_MS_KEY) || 0);
      }
    } catch {}

    const badge = document.getElementById("lastSyncTimeBadge");
    const sheetEl = document.getElementById("sheetSyncTimeText");
    const apiEl = document.getElementById("apiSyncTimeText");
    const sTxt = formatShortIctTime(sNum);
    const aTxt = formatShortIctTime(aNum);

    if (sheetEl && apiEl) {
      sheetEl.textContent = `Sheet: ${sTxt}`;
      apiEl.textContent = `API: ${aTxt}`;
      apiEl.classList.toggle("is-fresh", aNum > 0);
    } else if (badge) {
      badge.textContent = `Sheet: ${sTxt} · API: ${aTxt}`;
    }

    if (badge) {
      badge.classList.toggle("is-synced", sNum > 0 || aNum > 0);
      const sFull = sNum > 0 ? new Date(sNum + 7 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 19) + " ICT" : "-";
      const aFull = aNum > 0 ? new Date(aNum + 7 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 19) + " ICT" : "-";
      badge.title = `Last Sheet Sync (0 API quota): ${sFull} | Last Live API Fetch: ${aFull}`;
    }
  }

  function ensurePermanentLogIds() {
    const logs = loadLogs();
    let mutated = false;
    logs.forEach((item, idx) => {
      if (item && !item.logId) {
        const slug = `${item.date || ""}_${item.match || ""}_${item.marketLabel || ""}`.replace(/[^a-zA-Z0-9_]+/g, "_").slice(0, 48);
        item.logId = `log_${slug}_${idx}`;
        mutated = true;
      }
    });
    if (mutated) saveLogs(logs);
    return logs;
  }

  function computeRawBaselineLambda(fx, state) {
    const baseLg = getEffectiveLeague(fx.league, true);
    if (!baseLg) return null;
    const findRawTeam = (lid, tName) => {
      const checkLg = (id) => {
        const l = getEffectiveLeague(id, true);
        const hit = l ? matchTeamInList(l.teams, tName) : null;
        return hit ? applyTeamOverride(id, hit, true) : null;
      };
      const direct = checkLg(lid);
      if (direct) return direct;
      if (Array.isArray(baseLg.parentLeagues)) {
        for (const pid of baseLg.parentLeagues) {
          const phit = checkLg(pid);
          if (phit) return phit;
        }
      }
      for (const k of Object.keys(D.LEAGUES || {})) {
        const khit = checkLg(k);
        if (khit) return khit;
      }
      const avg = Number((((baseLg.lgHomeAvg || 5.3) + (baseLg.lgAwayAvg || 4.4)) / 2).toFixed(2));
      return { name: tName, forAvg: avg, againstAvg: avg };
    };

    const hTeam = findRawTeam(fx.league, fx.home);
    const aTeam = findRawTeam(fx.league, fx.away);
    if (!hTeam || !aTeam) return null;

    const est = M.estimateExpectedCorners({
      lgHomeAvg: baseLg.lgHomeAvg,
      lgAwayAvg: baseLg.lgAwayAvg,
      homeFor: hTeam.homeFor !== undefined ? hTeam.homeFor : hTeam.forAvg,
      homeAgainst: hTeam.homeAgainst !== undefined ? hTeam.homeAgainst : hTeam.againstAvg,
      homeRecentFor: hTeam.recentFor,
      homeRecentAgainst: hTeam.recentAgainst,
      awayFor: aTeam.awayFor !== undefined ? aTeam.awayFor : aTeam.forAvg,
      awayAgainst: aTeam.awayAgainst !== undefined ? aTeam.awayAgainst : aTeam.againstAvg,
      awayRecentFor: aTeam.recentFor,
      awayRecentAgainst: aTeam.recentAgainst,
      recentWeight: state.recentWeight,
      homeMod: 0,
      awayMod: 0,
      blendMode: state.blendMode,
    });
    return est.totalLambda;
  }

  function recomputePastCalibrationModel() {
    const store = loadPastStore();
    const entries = Object.values(store.entries || {});
    const state = readState();
    const deletedPastMap = loadTombstoneMap(TOMBSTONE_PAST_KEY);
    const lgBuckets = new Map();
    const gradedMatches = [];

    entries.forEach((row) => {
      if (!row || !row.home || !row.away || !hasValidActualCorners(row.actualCorners)) return;
      if (isPastMatchTombstoned(row.id, row, deletedPastMap)) return;
      const lid = mapApiLeagueId(row.league);
      const rawLam = computeRawBaselineLambda({ league: lid, home: row.home, away: row.away }, state) || Number(row.savedLambda || 9.5);
      if (!Number.isFinite(rawLam) || rawLam <= 0) return;
      const actual = Number(row.actualCorners);
      const err = actual - rawLam;
      if (!lgBuckets.has(lid)) lgBuckets.set(lid, []);
      lgBuckets.get(lid).push(err);
      gradedMatches.push({ lid, home: row.home, away: row.away, err });
    });

    const leaguesCal = {};
    lgBuckets.forEach((errs, lid) => {
      const baseLg = getEffectiveLeague(lid, true);
      if (!baseLg || errs.length === 0) return;
      const meanErr = errs.reduce((a, b) => a + b, 0) / errs.length;
      const shrunkDelta = Math.max(-1.6, Math.min(1.6, meanErr * (errs.length / (errs.length + 5))));
      const baseTotal = Math.max(2.0, (Number(baseLg.lgHomeAvg) || 5.3) + (Number(baseLg.lgAwayAvg) || 4.4));
      const factor = Math.max(0.85, Math.min(1.15, 1 + shrunkDelta / baseTotal));
      leaguesCal[lid] = { count: errs.length, delta: shrunkDelta, factor };
    });

    const teamBuckets = new Map();
    gradedMatches.forEach((m) => {
      const lgDelta = leaguesCal[m.lid] ? leaguesCal[m.lid].delta : 0;
      const teamShareErr = 0.5 * (m.err - lgDelta);
      [m.home, m.away].forEach((tName) => {
        const nk = normTeamLookup(tName);
        if (!nk) return;
        const scopedKey = `${m.lid}::${nk}`;
        if (!teamBuckets.has(scopedKey)) teamBuckets.set(scopedKey, { nk, vals: [] });
        teamBuckets.get(scopedKey).vals.push(teamShareErr);
      });
    });

    const teamsCal = {};
    teamBuckets.forEach((obj, scopedKey) => {
      const n = obj.vals.length;
      if (n === 0) return;
      const meanRes = obj.vals.reduce((a, b) => a + b, 0) / n;
      const shrunkTeamDelta = Math.max(-1.1, Math.min(1.1, meanRes * (n / (n + 4))));
      // In 50/50 blend mode, scaling one team's stats by fT shifts match lambda by ~0.75 * total * (fT - 1)
      const factor = Math.max(0.86, Math.min(1.14, 1 + shrunkTeamDelta / 7.5));
      teamsCal[scopedKey] = { count: n, delta: shrunkTeamDelta, factor };
      if (!teamsCal[obj.nk] || n > teamsCal[obj.nk].count) {
        teamsCal[obj.nk] = { count: n, delta: shrunkTeamDelta, factor };
      }
    });

    pastCalibrationState = {
      gradedCount: gradedMatches.length,
      leagues: leaguesCal,
      teams: teamsCal,
    };
    renderPastCalibrationBanner();
    return pastCalibrationState;
  }

  function renderPastCalibrationBanner() {
    const banner = document.getElementById("pastCalibrationBanner");
    const btn = document.getElementById("toggleAutoTuneBtn");
    if (btn) {
      btn.textContent = autoTuneFromPast ? "Auto-Tune: ON" : "Auto-Tune: OFF";
      btn.classList.toggle("btn-toggle-active", autoTuneFromPast);
    }
    if (!banner) return;
    const lgCount = Object.keys(pastCalibrationState.leagues || {}).length;
    const scopedTeamsCount = Object.keys(pastCalibrationState.teams || {}).filter((k) => k.includes("::")).length;
    const nGraded = pastCalibrationState.gradedCount || 0;

    if (nGraded === 0) {
      banner.style.display = "flex";
      banner.className = "past-cal-banner is-off";
      banner.innerHTML = `<span><strong>Team &amp; League Calibration:</strong> Enter Actual Corners or click Sync Sheet to calibrate team and league projections from <code>Past_Backtest</code> .</span>`;
      return;
    }

    banner.style.display = "flex";
    banner.className = `past-cal-banner${autoTuneFromPast ? "" : " is-off"}`;
    const statusTxt = autoTuneFromPast ? "ACTIVE" : "PAUSED";
    banner.innerHTML = `
      <span><strong>Auto-Tune (${statusTxt}):</strong> Calibrated from <strong>${nGraded}</strong> graded matches &middot; scaling <strong>${lgCount}</strong> leagues / <strong>${scopedTeamsCount}</strong> teams for upcoming matches</span>
      <span class="hint">Empirical Bayes Shrinkage</span> `;
  }

  function buildPastSheetPayloadRows(targetIds = null, allowExplicitClear = false) {
    const state = readState();
    const storeEntries = (loadPastStore().entries) || {};
    const allItems = buildPastDataset(state);
    const idFilter = Array.isArray(targetIds) ? new Set(targetIds) : null;
    return allItems
      .filter((it) => (idFilter ? idFilter.has(it.fx.id) : (it.isFinished || it.hasActual || it.isCustom)))
      .map((it) => {
        const savedEntry = storeEntries[it.fx.id] || null;
        const tier = it.signal.isHot70 ? "70%+" : it.signal.isPick ? "58%+" : "Lean";
        const result = !it.hasActual
          ? "Pending"
          : it.leanHit === null
          ? "PUSH"
          : it.signal.isPick
          ? (it.leanHit ? "HIT" : "MISS")
          : (it.leanHit ? "LEAN_HIT" : "LEAN_MISS");
        return {
          id: it.fx.id,
          dateGroup: it.fx.dateGroup || "",
          thaiDate: it.fx.thaiDate || "",
          thaiTime: it.fx.thaiTime || "FT",
          league: it.fx.league || "epl",
          home: it.fx.home,
          away: it.fx.away,
          scanLine: activeScanLine,
          expLambda: Number(it.totalLambda.toFixed(2)),
          fairLine: Number(it.fairLine.toFixed(1)),
          modelSide: it.leanSide.toUpperCase(),
          modelProbPct: Number((it.signal.prob * 100).toFixed(1)),
          tier,
          actualCorners: it.hasActual ? it.actualCorners : null,
          clearActual: Boolean(allowExplicitClear && idFilter && !it.hasActual),
          result,
          updatedAt: (savedEntry && savedEntry.updatedAt) ? String(savedEntry.updatedAt) : "",
        };
      });
  }



  function loadDeltaSyncMeta() {
    try {
      const obj = JSON.parse(localStorage.getItem(DELTA_SYNC_META_KEY) || "{}");
      return {
        lastLogsSyncMs: Number(obj.lastLogsSyncMs || 0),
        lastPastSyncMs: Number(obj.lastPastSyncMs || 0),
        logHashes: (obj && typeof obj.logHashes === "object") ? obj.logHashes : {},
        pastHashes: (obj && typeof obj.pastHashes === "object") ? obj.pastHashes : {},
      };
    } catch {
      return { lastLogsSyncMs: 0, lastPastSyncMs: 0, logHashes: {}, pastHashes: {} };
    }
  }
  function computeRowFingerprint(row, keys) {
    return keys.map((k) => String(row && row[k] !== undefined ? row[k] : "")).join("|");
  }
  function getChangedDeltaRows(rows, idKey, fpKeys, hashMap) {
    const out = [];
    const nextHashes = Object.assign({}, hashMap || {});
    (rows || []).forEach((r, idx) => {
      if (!r) return;
      const rid = String(r[idKey] || idx).trim();
      const fp = computeRowFingerprint(r, fpKeys);
      if (nextHashes[rid] !== fp) {
        out.push(r);
        nextHashes[rid] = fp;
      }
    });
    return { changed: out, nextHashes };
  }
  function commitDeltaSyncMeta(nextLogHashes, nextPastHashes) {
    try {
      localStorage.setItem(DELTA_SYNC_META_KEY, JSON.stringify({
        lastLogsSyncMs: Date.now(),
        lastPastSyncMs: Date.now(),
        logHashes: nextLogHashes || {},
        pastHashes: nextPastHashes || {},
      }));
    } catch {}
  }

  function loadTombstoneMap(key) {
    try {
      const obj = JSON.parse(localStorage.getItem(key) || "{}");
      return (obj && typeof obj === "object") ? obj : {};
    } catch {
      return {};
    }
  }
  function saveTombstoneMap(key, mapObj) {
    try {
      const entries = Object.entries(mapObj || {});
      const cutoff = Date.now() - 30 * 24 * 3600 * 1000;
      const pruned = {};
      entries.forEach(([k, ts]) => {
        if (Number(ts || 0) >= cutoff) pruned[k] = Number(ts || Date.now());
      });
      localStorage.setItem(key, JSON.stringify(pruned));
    } catch {}
  }
  function recordDeletedLogTombstone(logId) {
    if (!logId) return;
    const m = loadTombstoneMap(TOMBSTONE_LOGS_KEY);
    m[String(logId).trim()] = Date.now();
    saveTombstoneMap(TOMBSTONE_LOGS_KEY, m);
  }
  function clearDeletedLogTombstone(logId) {
    if (!logId) return;
    const m = loadTombstoneMap(TOMBSTONE_LOGS_KEY);
    delete m[String(logId).trim()];
    saveTombstoneMap(TOMBSTONE_LOGS_KEY, m);
  }
  function removePastDeltaHash(pastId) {
    if (!pastId) return;
    try {
      const meta = loadDeltaSyncMeta();
      if (meta.pastHashes && meta.pastHashes[pastId] !== undefined) {
        delete meta.pastHashes[pastId];
        localStorage.setItem(DELTA_SYNC_META_KEY, JSON.stringify(meta));
      }
    } catch {}
  }
  function recordDeletedPastTombstone(pastId, fxLike = null) {
    const m = loadTombstoneMap(TOMBSTONE_PAST_KEY);
    const now = Date.now();
    if (pastId) m[String(pastId).trim()] = now;
    if (fxLike) {
      const dKey = buildPastMatchDedupKey(fxLike);
      if (dKey) m[`dedup:${dKey}`] = now;
    }
    saveTombstoneMap(TOMBSTONE_PAST_KEY, m);
  }
  function clearDeletedPastTombstone(pastId, fxLike = null) {
    const m = loadTombstoneMap(TOMBSTONE_PAST_KEY);
    if (pastId) delete m[String(pastId).trim()];
    if (fxLike) {
      const dKey = buildPastMatchDedupKey(fxLike);
      if (dKey) delete m[`dedup:${dKey}`];
    }
    saveTombstoneMap(TOMBSTONE_PAST_KEY, m);
  }
  function mergeRemoteDeletedPastIds(remoteIds) {
    if (!Array.isArray(remoteIds) || remoteIds.length === 0) return 0;
    const m = loadTombstoneMap(TOMBSTONE_PAST_KEY);
    const store = loadPastStore();
    const now = Date.now();
    let added = 0;
    remoteIds.forEach((rawKey) => {
      const k = String(rawKey || "").trim();
      if (!k) return;
      if (!m[k]) {
        m[k] = now;
        added++;
      }
      if (store.entries && store.entries[k]) {
        delete store.entries[k];
      }
    });
    if (added > 0) {
      saveTombstoneMap(TOMBSTONE_PAST_KEY, m);
      savePastStore(store);
    }
    return added;
  }
  let versionMismatchDismissed = false;
  function checkBackendVersionHandshake(remoteVersion) {
    const rv = String(remoteVersion || "").trim();
    if (!rv || !els.versionMismatchBanner || !els.versionMismatchText) return;
    if (rv === APP_VERSION) {
      els.versionMismatchBanner.style.display = "none";
      return;
    }
    if (versionMismatchDismissed) return;
    els.versionMismatchText.innerHTML = `<strong>Apps Script Version Mismatch:</strong> Web App is <code>${escapeHtml(APP_VERSION)}</code>, but Google Sheets Web App is still <code>${escapeHtml(rv)}</code>. Please update <code>Matchlog&amp;Past.gs</code> and Deploy New Version.`;
    els.versionMismatchBanner.style.display = "flex";
  }
  if (els.dismissVersionMismatchBtn) {
    els.dismissVersionMismatchBtn.addEventListener("click", () => {
      versionMismatchDismissed = true;
      if (els.versionMismatchBanner) els.versionMismatchBanner.style.display = "none";
    });
  }

  async function autoFillCornersFromApi() {
    const apiUrl = getSavedApiUrl();
    if (!apiUrl || validateWebAppUrl(apiUrl)) {
      showSyncToast("Please set the Web App URL (/exec) in Settings first.", "error");
      setSettingsDrawerOpen(true);
      return;
    }
    if (els.autoFillCornersBtn) {
      els.autoFillCornersBtn.disabled = true;
      els.autoFillCornersBtn.textContent = "Fetching...";
    }
    try {
      showSyncToast("Fetching actual corners from API-Football (capped per click)...", "loading", 0);
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "autoFillCorners", maxMatches: 6 }),
        redirect: "follow",
      });
      const data = await res.json();
      if (data && data.version) checkBackendVersionHandshake(data.version);
      if (!data || !data.ok) {
        showSyncToast(`Auto-Fill failed: ${(data && data.error) || "Unknown error"}`, "error");
        return;
      }
      if (Array.isArray(data.rows) && data.rows.length > 0) {
        mergeRemotePastRows(data.rows, false);
        recomputePastCalibrationModel();
        populateTeamDropdowns();
        if (activeFixtureId) loadFixture(activeFixtureId, false);
        else recalculate();
        renderFixtures();
        renderPast();
      }
      const filled = Number(data.filled || 0);
      const checked = Number(data.checked || 0);
      showSyncToast(
        filled > 0
          ? `Auto-Filled ${filled} match${filled > 1 ? "es" : ""} (${checked} checked) & updated Auto-Tune`
          : (data.message || `Checked ${checked} pending matches — no new finished corner stats yet.`),
        filled > 0 ? "ok" : "info"
      );
      updateLastSyncBadge(Date.now());
    } catch (err) {
      showSyncToast(`Auto-Fill error: ${err && err.message ? err.message : err}`, "error");
    } finally {
      if (els.autoFillCornersBtn) {
        els.autoFillCornersBtn.disabled = false;
        els.autoFillCornersBtn.innerHTML = "&#9889; Auto-Fill Corners";
      }
    }
  }
  if (els.autoFillCornersBtn) {
    els.autoFillCornersBtn.addEventListener("click", autoFillCornersFromApi);
  }

  function setApiHealthBadge(state, label, titleText) {
    const el = document.getElementById("apiHealthBadge");
    if (!el) return;
    el.className = `api-health-badge is-${state || "idle"}`;
    el.textContent = label || "API: Idle";
    if (titleText) el.title = titleText;
    try {
      localStorage.setItem(API_HEALTH_KEY, JSON.stringify({ state: state || "idle", label: label || "API: Idle", title: titleText || "" }));
    } catch {}
  }

  function mergeRemotePastRows(remoteRows, skipImmediateRender = false) {
    if (!Array.isArray(remoteRows) || remoteRows.length === 0) return 0;
    const store = loadPastStore();
    const schedIds = new Set((D.UPCOMING_FIXTURES || []).map((f) => f.id));
    let mergedCount = 0;

    const deletedPastMap = loadTombstoneMap(TOMBSTONE_PAST_KEY);
    remoteRows.forEach((r) => {
      if (!r || !r.home || !r.away) return;
      const id = String(r.id || `past_${r.dateGroup || ""}_${r.home}_${r.away}`).trim();
      if (isPastMatchTombstoned(id, r, deletedPastMap)) return;
      const prev = store.entries[id];
      const localHasAct = Boolean(prev && hasValidActualCorners(prev.actualCorners));
      const remoteHasAct = hasValidActualCorners(r.actualCorners);
      const localUpd = (prev && prev.updatedAt) ? String(prev.updatedAt) : "";
      const remoteUpd = r.updatedAt ? String(r.updatedAt) : "";

      let finalAct = null;
      let finalUpd = remoteUpd || localUpd || "";
      if (localHasAct && remoteHasAct) {
        const remoteIsNewer = Boolean(remoteUpd && (!localUpd || remoteUpd > localUpd));
        finalAct = remoteIsNewer ? Math.round(Number(r.actualCorners)) : Math.round(Number(prev.actualCorners));
        finalUpd = remoteIsNewer ? remoteUpd : localUpd;
      } else if (remoteHasAct) {
        finalAct = Math.round(Number(r.actualCorners));
        finalUpd = remoteUpd || localUpd;
      } else if (localHasAct) {
        finalAct = Math.round(Number(prev.actualCorners));
        finalUpd = localUpd || remoteUpd;
      }

      const dg = String(r.dateGroup || (prev && prev.dateGroup) || "").slice(0, 10);
      const tm = String(r.thaiTime || (prev && prev.thaiTime) || "FT");
      store.entries[id] = {
        id,
        league: mapApiLeagueId(r.league || (prev && prev.league) || "epl"),
        dateGroup: dg,
        thaiDate: String(r.thaiDate || (prev && prev.thaiDate) || formatShortDateFromIso(dg)),
        thaiTime: tm,
        kickoffISO: (prev && prev.kickoffISO) || (dg && /^\d{2}:\d{2}$/.test(tm) ? `${dg}T${tm}:00+07:00` : (dg ? `${dg}T00:00:00+07:00` : "")),
        home: String(r.home).trim(),
        away: String(r.away).trim(),
        actualCorners: finalAct,
        isCustom: !schedIds.has(id),
        savedLambda: Number(r.expLambda || (prev && prev.savedLambda) || 9.5),
        savedOver95: prev && prev.savedOver95 !== undefined ? prev.savedOver95 : 0.5,
        updatedAt: finalUpd,
      };
      mergedCount++;
    });

    savePastStore(store);
    recomputePastCalibrationModel();
    if (!skipImmediateRender) {
      populateTeamDropdowns();
      if (activeFixtureId) loadFixture(activeFixtureId, false);
      else recalculate();
      renderFixtures();
      renderPast();
    }
    return mergedCount;
  }

  function mergeRemoteMatchLogs(remoteLogs) {
    if (!Array.isArray(remoteLogs) || remoteLogs.length === 0) return 0;
    const localLogs = ensurePermanentLogIds();
    const byId = new Map();
    localLogs.forEach((item) => {
      if (item && item.logId) byId.set(item.logId, item);
    });
    let changed = 0;
    const deletedLogsMap = loadTombstoneMap(TOMBSTONE_LOGS_KEY);
    remoteLogs.forEach((r) => {
      if (!r || !r.match) return;
      const lid = String(r.logId || "").trim();
      if (!lid || deletedLogsMap[lid]) return;
      if (byId.has(lid)) {
        const cur = byId.get(lid);
        const rValid = r.result && ["pending", "won", "lost", "push"].includes(r.result);
        const remoteNewer = r.updatedAt && (!cur.updatedAt || String(r.updatedAt) > String(cur.updatedAt));
        if (rValid && r.result !== cur.result && ((cur.result === "pending" && r.result !== "pending") || remoteNewer)) {
          cur.result = r.result;
          if (r.updatedAt) cur.updatedAt = String(r.updatedAt);
          changed++;
        }
        return;
      }
      const addedObj = {
        logId: lid,
        updatedAt: String(r.updatedAt || ""),
        date: String(r.date || ""),
        match: String(r.match || ""),
        marketLabel: String(r.marketLabel || ""),
        lambda: Number(r.lambda || 0),
        probPct: Number(r.probPct || 0),
        odds: Number(r.odds || 1.9),
        evPct: Number(r.evPct || 0),
        stake: Math.round(Number(r.stake || 0)),
        result: ["pending", "won", "lost", "push"].includes(r.result) ? r.result : "pending",
        note: String(r.note || ""),
      };
      localLogs.push(addedObj);
      byId.set(lid, addedObj);
      changed++;
    });
    if (changed > 0) {
      saveLogs(localLogs);
      renderTracker();
    }
    return changed;
  }

  async function pushLedgerRowsToSheet(rowsToPush, silent = false) {
    const apiUrl = getSavedApiUrl();
    if (!apiUrl || validateWebAppUrl(apiUrl)) {
      if (!silent) {
        showSyncToast("Please set the Web App URL (/exec) in Settings before syncing.", "error");
        setSettingsDrawerOpen(true);
      }
      return;
    }
    const payloadRows = rowsToPush || ensurePermanentLogIds();
    try {
      if (!silent && !rowsToPush) showSyncToast("Syncing Bet Ledger with MatchLog sheet...", "loading", 0);
      if (!rowsToPush && payloadRows.length === 0) {
        const sep = apiUrl.includes("?") ? "&" : "?";
        const pullRes = await fetch(`${apiUrl}${sep}action=matchLogs&_ts=${Date.now()}`, { method: "GET", redirect: "follow" });
        const pullData = await pullRes.json();
        if (pullData && pullData.ok && Array.isArray(pullData.rows)) {
          const cnt = mergeRemoteMatchLogs(pullData.rows);
          updateLastSyncBadge(Date.now());
          if (!silent) showSyncToast(`Pulled Bet Ledger from sheet (${cnt} items)`, "ok");
        }
        return;
      }
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "pushMatchLog", fixtures: payloadRows }),
        redirect: "follow",
      });
      const data = await res.json();
      if (data && data.ok) {
        if (Array.isArray(data.rows)) mergeRemoteMatchLogs(data.rows);
        updateLastSyncBadge(Date.now());
        if (!silent) showSyncToast(`Saved Bet Ledger to MatchLog (${data.totalRows || payloadRows.length} items)`, "ok");
      } else if (!silent) {
        showSyncToast("Bet Ledger sync failed: " + ((data && data.error) || "Unknown error"), "error");
      }
    } catch (err) {
      if (!silent) showSyncToast("Bet Ledger sync failed: " + err.message, "error");
    }
  }

  async function deleteLedgerRowFromSheet(logId) {
    const apiUrl = getSavedApiUrl();
    if (!logId || !apiUrl || validateWebAppUrl(apiUrl)) return;
    try {
      await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "deleteMatchLog", fixtures: [logId] }),
        redirect: "follow",
      });
      updateLastSyncBadge(Date.now());
    } catch {}
  }

  async function deletePastRowFromSheet(pastId, refFx = null) {
    const apiUrl = getSavedApiUrl();
    if (!pastId || !apiUrl || validateWebAppUrl(apiUrl)) return;
    const targets = [pastId];
    if (refFx && refFx.home && refFx.away) {
      targets.push({
        id: pastId,
        league: refFx.league || "",
        dateGroup: refFx.dateGroup || "",
        home: refFx.home,
        away: refFx.away,
      });
    }
    try {
      await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "deletePast", fixtures: targets }),
        redirect: "follow",
      });
      updateLastSyncBadge(Date.now());
    } catch {}
  }

  async function unhidePastRowsOnSheet(keysToUnhide) {
    const apiUrl = getSavedApiUrl();
    if (!Array.isArray(keysToUnhide) || keysToUnhide.length === 0 || !apiUrl || validateWebAppUrl(apiUrl)) return;
    try {
      await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "unhidePast", fixtures: keysToUnhide }),
        redirect: "follow",
      });
      updateLastSyncBadge(Date.now());
    } catch {}
  }

  async function syncBacktestWithSheet(targetIds = null, silent = false) {
    const apiUrl = getSavedApiUrl();
    if (!apiUrl || validateWebAppUrl(apiUrl)) {
      if (!silent) {
        showSyncToast("Please set the Web App URL (/exec) in Settings before syncing.", "error");
        setSettingsDrawerOpen(true);
      }
      return;
    }
    try {
      if (!silent) showSyncToast("Syncing Backtest with Past_Backtest sheet...", "loading", 0);
      const sep = apiUrl.includes("?") ? "&" : "?";
      if (!targetIds) {
        const localDeletedIds = Object.keys(loadTombstoneMap(TOMBSTONE_PAST_KEY)).filter((k) => !k.startsWith("dedup:"));
        if (localDeletedIds.length > 0) {
          await fetch(apiUrl, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ action: "deletePast", fixtures: localDeletedIds }),
            redirect: "follow",
          }).catch(() => {});
        }
        const pullRes = await fetch(`${apiUrl}${sep}action=pastBacktest&_ts=${Date.now()}`, { method: "GET", redirect: "follow" });
        const pullData = await pullRes.json();
        if (pullData && pullData.ok) {
          if (Array.isArray(pullData.deletedPastIds) && pullData.deletedPastIds.length > 0) {
            mergeRemoteDeletedPastIds(pullData.deletedPastIds);
          }
          if (Array.isArray(pullData.rows)) {
            mergeRemotePastRows(pullData.rows, true);
          }
        }
      }
      const outRows = buildPastSheetPayloadRows(targetIds, Boolean(targetIds));
      if (outRows.length > 0) {
        const pushRes = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action: "pushPast", fixtures: outRows }),
          redirect: "follow",
        });
        const pushData = await pushRes.json();
        if (pushData && pushData.ok && Array.isArray(pushData.rows)) {
          mergeRemotePastRows(pushData.rows, true);
        }
      }
      recomputePastCalibrationModel();
      populateTeamDropdowns();
      if (activeFixtureId) loadFixture(activeFixtureId, false);
      else recalculate();
      renderFixtures();
      renderPast();
      updateLastSyncBadge(Date.now());
      if (!silent) {
        const totalPastRows = Object.keys(loadPastStore().entries || {}).length;
        showSyncToast(`Backtest synced (${totalPastRows} matches · Auto-Tune from ${pastCalibrationState.gradedCount} graded matches)`, "ok");
      }
    } catch (err) {
      if (!silent) showSyncToast("Backtest sync failed: " + err.message, "error");
    }
  }

  function scheduleDebouncedPastRowSync(fxId) {
    recomputePastCalibrationModel();
    populateTeamDropdowns();
    if (activeFixtureId) loadFixture(activeFixtureId, false);
    else recalculate();
    renderFixtures();
    if (pastPushDebounceTimer) clearTimeout(pastPushDebounceTimer);
    pastPushDebounceTimer = setTimeout(() => {
      syncBacktestWithSheet(fxId ? [fxId] : null, true);
    }, 800);
  }

  // Event hooks for Bet Ledger -> Google Sheets (MatchLog)
  let pendingDeletedLogId = "";
  const captureDeleteLogId = (e) => {
    const delBtn = e.target.closest(".del-log-btn");
    if (!delBtn) return;
    const idx = Number(delBtn.dataset.idx);
    const logs = ensurePermanentLogIds();
    pendingDeletedLogId = (logs[idx] && logs[idx].logId) ? logs[idx].logId : "";
  };
  els.trackerBody?.addEventListener("click", captureDeleteLogId, true);
  els.trackerCards?.addEventListener("click", captureDeleteLogId, true);

  els.saveLogBtn?.addEventListener("click", () => {
    const logs = ensurePermanentLogIds();
    if (logs.length > 0) { clearDeletedLogTombstone(logs[0].logId); pushLedgerRowsToSheet([logs[0]], false); }
  });

  const onLedgerResultChange = (e) => {
    if (!e.target.classList.contains("result-select")) return;
    const idx = Number(e.target.dataset.idx);
    const logs = ensurePermanentLogIds();
    if (logs[idx]) pushLedgerRowsToSheet([logs[idx]], false);
  };
  els.trackerBody?.addEventListener("change", onLedgerResultChange);
  els.trackerCards?.addEventListener("change", onLedgerResultChange);

  const onLedgerDeleteClick = (e) => {
    if (!e.target.closest(".del-log-btn")) return;
    if (pendingDeletedLogId) {
      recordDeletedLogTombstone(pendingDeletedLogId);
      deleteLedgerRowFromSheet(pendingDeletedLogId);
      pendingDeletedLogId = "";
    }
  };
  els.trackerBody?.addEventListener("click", onLedgerDeleteClick);
  els.trackerCards?.addEventListener("click", onLedgerDeleteClick);

  document.getElementById("syncLedgerSheetBtn")?.addEventListener("click", () => {
    pushLedgerRowsToSheet(null, false);
  });

  // Event hooks for Backtest <-> Google Sheets (Past_Backtest) & Auto-Tune
  const onPastInputSync = (e) => {
    if (e.target.classList.contains("past-actual-input")) {
      scheduleDebouncedPastRowSync(e.target.dataset.pastId);
    }
  };
  els.pastBody?.addEventListener("change", onPastInputSync);
  els.pastCards?.addEventListener("change", onPastInputSync);

  els.restoreHiddenPastBtn?.addEventListener("click", async () => {
    const hiddenSched = getHiddenScheduleMatches();
    if (hiddenSched.length === 0) return;
    const unhideKeys = [];
    hiddenSched.forEach((fx) => {
      unhideKeys.push(fx.id);
      const dKey = buildPastMatchDedupKey(fx);
      if (dKey) unhideKeys.push(`dedup:${dKey}`);
      clearDeletedPastTombstone(fx.id, fx);
      removePastDeltaHash(fx.id);
    });
    recomputePastCalibrationModel();
    renderPast();
    showSyncToast(`Restored ${hiddenSched.length} hidden schedule match${hiddenSched.length > 1 ? "es" : ""} to Backtest`, "ok");
    await unhidePastRowsOnSheet(unhideKeys);
    syncBacktestWithSheet(null, true);
  });

  els.pastAddSubmitBtn?.addEventListener("click", () => {
    setTimeout(() => {
      recomputePastCalibrationModel();
      syncBacktestWithSheet(null, false);
    }, 100);
  });

  document.getElementById("syncPastSheetBtn")?.addEventListener("click", () => {
    syncBacktestWithSheet(null, false);
  });

  document.getElementById("toggleAutoTuneBtn")?.addEventListener("click", () => {
    autoTuneFromPast = !autoTuneFromPast;
    try {
      localStorage.setItem(AUTO_TUNE_STORAGE_KEY, autoTuneFromPast ? "1" : "0");
    } catch {}
    recomputePastCalibrationModel();
    populateTeamDropdowns();
    if (activeFixtureId) loadFixture(activeFixtureId, false);
    else recalculate();
    renderFixtures();
    renderPast();
    showSyncToast(
      autoTuneFromPast
        ? `Auto-Tune enabled (using ${pastCalibrationState.gradedCount} graded matches)`
        : "Auto-Tune paused (using baseline stats)", "info"
    );
  });


  async function pingApiHealthCheck() {
    const apiUrl = getSavedApiUrl();
    const urlErr = validateWebAppUrl(apiUrl);
    if (urlErr) {
      setApiStatusUi(urlErr, "error");
      setApiHealthBadge("err", "API: No URL", urlErr);
      return;
    }
    setApiStatusUi("Checking Apps Script health & API keys...", "loading");
    try {
      const sep = apiUrl.includes("?") ? "&" : "?";
      const res = await fetch(`${apiUrl}${sep}action=ping&_ts=${Date.now()}`, { method: "GET", redirect: "follow" });
      const data = await res.json();
      if (!data || !data.ok) throw new Error((data && data.error) || "Ping failed");
      const fdOk = Boolean(data.hasFdKey);
      const fbOk = Boolean(data.hasApiFbKey);
      const state = (fdOk && fbOk) ? "ok" : "warn";
      const label = (fdOk && fbOk) ? "API: Keys OK" : `API: FD=${fdOk ? "OK" : "NO"} FB=${fbOk ? "OK" : "NO"}`;
      const title = `Version ${data.version || "unknown"} · FOOTBALL_DATA_API_KEY=${fdOk ? "set" : "missing"} · API_FOOTBALL_KEY=${fbOk ? "set" : "missing"}`;
      setApiHealthBadge(state, label, title);
      setApiStatusUi(`Health OK (${data.version || "v85.34"}): FD Key=${fdOk ? "SET" : "MISSING"}, API-Football Key=${fbOk ? "SET" : "MISSING"}.`, state === "ok" ? "ok" : "info");
    } catch (err) {
      const msg = err && err.message ? err.message : String(err);
      setApiHealthBadge("err", "API: Ping Err", msg);
      setApiStatusUi(`Health check failed: ${msg}`, "error");
    }
  }

  document.getElementById("settingsPingApiBtn")?.addEventListener("click", pingApiHealthCheck);

  document.getElementById("copyPasteTemplateBtn")?.addEventListener("click", async () => {
    const sample = "26/12 22:00 | A-League | Sydney FC vs Macarthur FC\n27/12 01:30 | Liga Portugal | Porto vs Benfica";
    try {
      await navigator.clipboard.writeText(sample);
      setApiStatusUi("Copied Smart Paste template to clipboard.", "ok");
    } catch {
      const ta = document.getElementById("settingsSmartPaste");
      if (ta && !ta.value.trim()) ta.value = sample;
      setApiStatusUi("Inserted Smart Paste template into box.", "info");
    }
  });
  document.getElementById("pasteClipboardBtn")?.addEventListener("click", async () => {
    try {
      const txt = await navigator.clipboard.readText();
      const ta = document.getElementById("settingsSmartPaste");
      if (ta && txt) {
        ta.value = txt.trim();
        setApiStatusUi("Pasted clipboard lines into Smart Paste.", "ok");
      }
    } catch {
      setApiStatusUi("Clipboard read blocked by browser; paste manually with Ctrl+V.", "info");
    }
  });

  document.getElementById("settingsForceApiBtn")?.addEventListener("click", () => {
    if (settingsApiUrl && settingsApiUrl.value.trim()) {
      try { localStorage.setItem(API_URL_KEY, settingsApiUrl.value.trim()); } catch {}
    }
    const url = getSavedApiUrl();
    const urlErr = validateWebAppUrl(url);
    if (urlErr) { setApiStatusUi(urlErr, "error"); return; }
    setSettingsDrawerOpen(false);
    syncFromApiWebApp("sync", true);
  });
  document.getElementById("toggleLedgerCalBtn")?.addEventListener("click", () => {
    ledgerCalOpen = !ledgerCalOpen;
    renderCalibration(loadLogs());
  });
  const ledgerModeSlicerEl = document.getElementById("ledgerModeSlicer");
  ledgerModeSlicerEl?.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill-btn");
    if (!btn || !btn.dataset.ledgermode) return;
    activeLedgerMode = btn.dataset.ledgermode;
    ledgerModeSlicerEl.querySelectorAll(".pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.ledgermode === activeLedgerMode));
    renderTracker();
  });
  const ledgerFilterSlicerEl = document.getElementById("ledgerFilterSlicer");
  ledgerFilterSlicerEl?.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill-btn");
    if (!btn || !btn.dataset.ledgerfilter) return;
    activeLedgerFilter = btn.dataset.ledgerfilter;
    ledgerFilterSlicerEl.querySelectorAll(".pill-btn").forEach((b) => b.classList.toggle("active", b.dataset.ledgerfilter === activeLedgerFilter));
    renderTracker();
  });
  document.getElementById("ledgerSearch")?.addEventListener("input", renderTracker);
  // Initialize permanent log IDs, Backtest calibration & Last Updated badge on startup
  ensurePermanentLogIds();
  recomputePastCalibrationModel();
  try {
    const savedSheetMs = Number(localStorage.getItem(LAST_SYNC_MS_KEY) || 0);
    const savedApiMs = Number(localStorage.getItem(LAST_API_SYNC_MS_KEY) || 0);
    if (savedSheetMs > 0 || savedApiMs > 0) updateLastSyncBadge(savedSheetMs || 0, savedApiMs || 0);
    const savedHealth = JSON.parse(localStorage.getItem(API_HEALTH_KEY) || "null");
    if (savedHealth && savedHealth.label) setApiHealthBadge(savedHealth.state, savedHealth.label, savedHealth.title);
  } catch {}
  // Quiet background hydrate of Past_Backtest & MatchLog if Web App URL is already configured
  setTimeout(() => {
    const startupUrl = getSavedApiUrl();
    if (startupUrl && !validateWebAppUrl(startupUrl)) {
      const sep = startupUrl.includes("?") ? "&" : "?";
      fetch(`${startupUrl}${sep}action=fixtures&_ts=${Date.now()}`, { method: "GET", redirect: "follow" })
        .then((r) => r.json())
        .then((d) => {
          if (!d || !d.ok) return;
          if (d.version) checkBackendVersionHandshake(d.version);
          if (Array.isArray(d.deletedPastIds) && d.deletedPastIds.length > 0) {
            if (mergeRemoteDeletedPastIds(d.deletedPastIds) > 0) renderPast();
          }
          if (Array.isArray(d.pastRows) && d.pastRows.length > 0) mergeRemotePastRows(d.pastRows, false);
          if (Array.isArray(d.matchLogs) && d.matchLogs.length > 0) mergeRemoteMatchLogs(d.matchLogs);
          if (d.lastSyncMs || d.lastApiSyncMs) updateLastSyncBadge(d.lastSyncMs || Date.now(), d.lastApiSyncMs || null);
        })
        .catch(() => {});
    }
  }, 400);

  setStatsDrawerOpen(false);
  syncScanLineUI();
  syncEvMarketOptions();
  syncEvModeUI();
  syncOddsFormatTag();
  renderDateSlicerPills();
  populateTeamDropdowns();
  populatePastLeagueDropdowns();
  syncLeaguePillsUI();
  updateSortLabels();
  refreshSettingsDbMeta();
  loadFixture("", true);
  renderTracker();
  renderPast();
  setActivePageTab(activePageTab, false);
})();
