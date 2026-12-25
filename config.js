/**
 * Corner Analytics — Configuration, Constants & Pure Utilities (v85.37)
 */
(function (global) {
  "use strict";

  const APP_VERSION = "v85.37";

  const STORAGE_KEYS = {
    STORAGE_KEY: "corneredge_logs_v1",
    PAST_STORAGE_KEY: "corneredge_past_v1",
    PREFS_KEY: "corneredge_prefs_v1",
    LEAGUE_FILTER_KEY: "corneredge_active_leagues_v1",
    LEAGUE_EXCLUDE_KEY: "corneredge_excluded_leagues_v1",
    EV_MODE_KEY: "corneredge_ev_mode_v1",
    COTW_KEY: "corneredge_cotw_prefs_v1",
    PAGE_TAB_KEY: "corneredge_active_page_v1",
    DB_OVERRIDE_KEY: "corneredge_db_overrides_v1",
    BACKUP_META_KEY: "corneredge_last_backup_v1",
    API_URL_KEY: "corneredge_api_url_v1",
    API_CACHE_KEY: "corneredge_api_fixtures_v1",
    LAST_SYNC_MS_KEY: "corneredge_last_sync_ms_v1",
    LAST_API_SYNC_MS_KEY: "corneredge_last_api_sync_ms_v1",
    TOMBSTONE_LOGS_KEY: "corneredge_tombstone_logs_v1",
    DELTA_SYNC_META_KEY: "corneredge_delta_sync_meta_v1",
    TOMBSTONE_PAST_KEY: "corneredge_tombstone_past_v1",
    API_HEALTH_KEY: "corneredge_api_health_v1",
    API_QUOTA_KEY: "corneredge_api_quota_v1",
    AUTO_TUNE_STORAGE_KEY: "corneredge_past_autotune_v1",
  };

  const PATCH_LOG = [
    {
      version: "v85.37",
      date: "2026-12-26",
      tag: "Latest",
      items: [
        "<strong>Fixed Smart Sync Crash (<code>sync.js</code> &amp; <code>app.js</code>):</strong> Restored <code>logHashes</code> / <code>pastHashes</code> keys in <code>loadDeltaSyncMeta()</code> so <code>Object.keys(deltaMeta.logHashes)</code> never throws a <code>TypeError</code> during Smart Sync, deferred delta hash commits until after a confirmed <code>ok</code> response, and fixed an undeclared <code>msg</code> variable in the Smart Sync error handler.",
        "<strong>Restored Smart Sync Button &amp; Toast UI (<code>sync.js</code>):</strong> Preserved icon and label spans inside <code>#smartSyncBtn</code>, restored <code>toast-*</code> CSS classes and <code>#fixturesSyncHint</code> updates, and added support for Google Workspace domain Web App URLs.",
        "<strong>06:00 ICT Auto-Trigger Hardening (<code>Matchlog&amp;Past.gs</code>):</strong> Confirmed <code>setupDailyMorningTrigger()</code> runs <code>dailyMorningRoutine()</code> at <code>06:00–06:59 ICT</code> and guarded <code>withSheetWriteLock_()</code> so write operations fail cleanly if another sync holds the lock."
      ]
    },
    {
      version: "v85.36",
      date: "2026-12-26",
      tag: "Scope &amp; Quota Fix",
      items: [
        "<strong>Fixed Startup Module Scope Bug (<code>config.js</code>):</strong> Moved <code>TEAM_ALIASES</code>, <code>API_LEAGUE_MAP</code>, and <code>mapApiLeagueId()</code> into <code>CornerConfig</code> so team normalization and deduplication work cleanly across all modules.",
        "<strong>Fixed Equity Curve &amp; Drawdown Chronology (<code>ledger.js</code>):</strong> Ordered settled bets chronologically using base-36 timestamps from <code>logId</code> and <code>date</code> so cumulative PnL, Max Drawdown, and Streaks calculate oldest-to-newest.",
        "<strong>07:00 ICT Quota Rollover &amp; Safe Auto-Fill (<code>sync.js</code> / <code>Matchlog&amp;Past.gs</code>):</strong> Automatically resets displayed API-Football quota after 00:00 UTC (07:00 ICT), prevents <code>Auto-Fill Corners</code> from querying live/unfinished matches or treating missing stats (<code>null</code>) as 0 corners, and syncs newly finished local rows before auto-filling."
      ]
    },
    {
      version: "v85.35",
      date: "2026-12-26",
      tag: "Modular &amp; Quota",
      items: [
        "<strong>Modular Code Architecture:</strong> Split <code>app.js</code> into dedicated modules (<code>config.js</code>, <code>sync.js</code>, <code>ledger.js</code>, <code>backtest.js</code>, and core <code>app.js</code>) for cleaner maintenance, faster debugging, and lower regression risk.",
        "<strong>Live API-Football Quota Display:</strong> <code>Matchlog&amp;Past.gs</code> now captures <code>x-ratelimit-requests-remaining</code> headers from every API-Football request and displays exact remaining quota (e.g., <code>API: 84/100 left</code>) on the top status badge."
      ]
    },
    {
      version: "v85.34",
      date: "2026-12-26",
      tag: "06:00 Trigger",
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

  const TEAM_ALIASES = { "man city": "manchester city", "man united": "manchester united", "man utd": "manchester united", "spurs": "tottenham hotspur", "tottenham": "tottenham hotspur", "wolves": "wolverhampton wanderers", "brighton": "brighton hove albion", "brighton hove": "brighton hove albion", "newcastle": "newcastle united", "nottingham": "nottingham forest", "nottm forest": "nottingham forest", "bournemouth": "afc bournemouth", "west ham": "west ham united", "leeds": "leeds united", "ipswich": "ipswich town", "coventry": "coventry city", "hull": "hull city", "bayern": "bayern munchen", "bayern munich": "bayern munchen", "leverkusen": "bayer 04 leverkusen", "bayer leverkusen": "bayer 04 leverkusen", "dortmund": "borussia dortmund", "gladbach": "borussia monchengladbach", "mgladbach": "borussia monchengladbach", "frankfurt": "eintracht frankfurt", "stuttgart": "vfb stuttgart", "leipzig": "rb leipzig", "freiburg": "sc freiburg", "mainz": "fsv mainz 05", "koln": "fc koln", "cologne": "fc koln", "bremen": "sv werder bremen", "werder": "sv werder bremen", "union berlin": "fc union berlin", "inter": "inter milan", "internazionale": "inter milan", "milan": "ac milan", "roma": "as roma", "psg": "paris saint germain", "paris sg": "paris saint germain", "marseille": "olympique de marseille", "lyon": "olympique lyonnais", "lille": "losc lille", "monaco": "as monaco", "rennes": "stade rennais", "brest": "stade brestois 29", "atletico": "atletico madrid", "atleti": "atletico madrid", "athletic": "athletic bilbao", "athletic club": "athletic bilbao", "betis": "real betis", "sociedad": "real sociedad", "celta": "celta vigo", "alaves": "deportivo alaves", "ajax": "afc ajax", "psv": "psv eindhoven", "benfica": "sl benfica", "porto": "fc porto", "sporting": "sporting cp", "braga": "sc braga", "ws wanderers": "western sydney wanderers", "wsw": "western sydney wanderers", "western sydney": "western sydney wanderers", "central coast": "central coast mariners", "cc mariners": "central coast mariners", "mariners": "central coast mariners", "melbourne vic": "melbourne victory", "victory": "melbourne victory", "wellington": "wellington phoenix", "phoenix": "wellington phoenix", "nix": "wellington phoenix", "adelaide": "adelaide united", "adelaide utd": "adelaide united", "brisbane": "brisbane roar", "roar": "brisbane roar", "perth": "perth glory", "glory": "perth glory", "jets": "newcastle jets",
  };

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

  function mapApiLeagueId(rawLeague) {
    const key = String(rawLeague || "").toLowerCase().trim().replace(/[\s-]+/g, "_");
    const leagues = (global.CornerData && global.CornerData.LEAGUES) || {};
    return API_LEAGUE_MAP[key] || (leagues[key] ? key : "epl");
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function getIctDateString(nowMs = Date.now()) {
    return new Date(nowMs + 7 * 3600 * 1000).toISOString().slice(0, 10);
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
  function formatShortIctTime(ms) {
    const num = Number(ms || 0);
    if (!Number.isFinite(num) || num <= 0) return "-";
    const ictIso = new Date(num + 7 * 3600 * 1000).toISOString();
    const dd = ictIso.slice(8, 10);
    const mm = ictIso.slice(5, 7);
    const hhmm = ictIso.slice(11, 16);
    return `${hhmm} (${dd}/${mm})`;
  }
  function formatShortDateFromIso(isoStr) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) {
      const [, m, d] = isoStr.split("-");
      return `${d}/${m}`;
    }
    return isoStr || "-";
  }
  function hasValidActualCorners(val) {
    if (val === null || val === undefined || val === "") return false;
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 && n <= 50;
  }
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
  function csvEscape(val) {
    const s = String(val ?? "");
    return `"${s.replace(/"/g, '""')}"`;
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
  function buildPastMatchDedupKey(fxLike) {
    if (!fxLike || !fxLike.home || !fxLike.away) return "";
    const lg = mapApiLeagueId(fxLike.league || "epl");
    const dg = String(fxLike.dateGroup || "").trim().slice(0, 10);
    const h = normTeamLookup(fxLike.home);
    const a = normTeamLookup(fxLike.away);
    if (!h || !a) return "";
    return `${lg}|${dg}|${h}|${a}`;
  }

  global.CornerConfig = {
    APP_VERSION,
    STORAGE_KEYS,
    PATCH_LOG,
    LEAGUE_META_DISPLAY,
    TEAM_ALIASES,
    API_LEAGUE_MAP,
    mapApiLeagueId,
    escapeHtml, getIctDateString, formatDateGroupLabel, formatShortIctTime, formatShortDateFromIso, hasValidActualCorners, normTeamLookup, csvEscape, parseCSVLine, formatLedgerMarketHtml, buildPastMatchDedupKey,
  };
})(window);
