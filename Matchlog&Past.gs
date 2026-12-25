/**
 * Corner Analytics v85.37 - Matchlog&Past.gs (Bugfix, Key-Wipe Guard & Smart Sync Hardened)
 * - Default Run Target: syncAllApiFixtures (placed first so clicking Run in GAS never wipes API keys)
 * - Primary: football-data.org (fd_*) — 10 Core Leagues (14-day window)
 * - Extra: API-Football (apifb_*) — 18 Secondary Leagues & Cups (2-day Free Plan window)
 * - Supplement: OpenLigaDB (oldb_*) — German Leagues (bl1, bl2) with auto European season year
 * - Manual: Smart Paste / Push Sheet (manual_*, protected from API overwrite)
 */

var VERSION = "v85.37";
var TIMEZONE = "Asia/Bangkok";
var SHEET_FIXTURES = "Fixtures_Schedule";
var SHEET_MATCHLOG = "MatchLog";
var SHEET_PAST = "Past_Backtest";
var PROP_FD_KEY = "FOOTBALL_DATA_API_KEY";
var PROP_APIFB_KEY = "API_FOOTBALL_KEY";
var PROP_LAST_SYNC = "LAST_API_SYNC_MS";
var PROP_DELETED_PAST = "DELETED_PAST_IDS_V1";
var PROP_APIFB_QUOTA = "API_FOOTBALL_QUOTA_JSON";
var SMART_SYNC_COOLDOWN_MS = 3 * 60 * 1000; // 3 minutes cooldown to protect API quota

// 10 Core Automated Leagues (football-data.org)
var FD_COMPETITIONS = [
  { code: "PL",  league: "premier_league",   label: "Premier League" },
  { code: "ELC", league: "championship",     label: "Championship" },
  { code: "BL1", league: "bundesliga",       label: "Bundesliga" },
  { code: "PD",  league: "la_liga",          label: "La Liga" },
  { code: "SA",  league: "serie_a",          label: "Serie A" },
  { code: "FL1", league: "ligue_1",          label: "Ligue 1" },
  { code: "DED", league: "eredivisie",       label: "Eredivisie" },
  { code: "PPL", league: "primeira_liga",    label: "Primeira Liga" },
  { code: "BSA", league: "brazil_serie_a",   label: "Brazil Serie A" },
  { code: "CL",  league: "champions_league", label: "UEFA Champions League" }
];

// OpenLigaDB Supplement (German leagues only)
var OLDB_TARGETS = [
  { shortcut: "bl1", league: "bundesliga" },
  { shortcut: "bl2", league: "bundesliga2" }
];

// 18 Extra Leagues & Domestic Cups (API-Football v3)
var API_FOOTBALL_LEAGUES = {
  3: "uel",
  848: "uecl",
  45: "facup",
  48: "eflcup",
  81: "dfbpokal",
  143: "copadelrey",
  137: "coppaitalia",
  66: "coupedefrance",
  98: "j1",
  188: "aleague",
  307: "saudi",
  141: "segunda",
  144: "proleague",
  203: "superlig",
  207: "swiss",
  103: "eliteserien",
  113: "allsvenskan",
  119: "superliga"
};

var SOURCE_PRIORITY = {
  manual: 4,
  fd: 3,
  apifb: 2,
  oldb: 1
};

var FIXTURE_HEADERS = [
  "id",
  "league",
  "dateGroup",
  "thaiDate",
  "thaiTime",
  "kickoffISO",
  "home",
  "away",
  "source",
  "updatedAt"
];

/**
 * DEFAULT RUN FUNCTION (1st in dropdown): Incremental API sync preserving manual_* and recent 7d matches
 */
function syncAllApiFixtures(lookaheadDays) {
  var days = (typeof lookaheadDays === "number" && lookaheadDays > 0) ? lookaheadDays : 14;
  var existing = readExistingFixtures_();
  var fdRows = fetchFootballDataFixtures_(days);
  var apifbRows = fetchApiFootballFixtures_(2);
  var oldbRows = fetchOpenLigaGermanFixtures_(getCurrentEuropeanSeasonYear_(), days);

  var merged = mergeFixturesWithPriority_(existing, fdRows.concat(apifbRows, oldbRows));
  var savedRows = writeFixturesToSheet_(merged);
  var syncMs = setLastSyncMs_(Date.now());

  var msg = VERSION + " Sync complete: fd=" + fdRows.length +
    " | apifb=" + apifbRows.length +
    " | oldb=" + oldbRows.length +
    " | total=" + savedRows.length;
  Logger.log(msg);
  return {
    ok: true,
    version: VERSION,
    mode: "merge",
    fd: fdRows.length,
    apifb: apifbRows.length,
    oldb: oldbRows.length,
    total: savedRows.length,
    count: savedRows.length,
    lastSyncMs: syncMs,
    fixtures: savedRows,
    pastRows: getPastBacktestRows_(),
    deletedPastIds: getDeletedPastIdsList_(),
    matchLogs: getMatchLogRows_(),
    message: msg
  };
}

/**
 * Smart Sync with 3-minute cooldown protection
 */
function smartSyncFixtures(lookaheadDays, forceSync, incomingPastRows, incomingMatchLogs, deletedPastIds, deletedLogIds) {
  var days = (typeof lookaheadDays === "number" && lookaheadDays > 0) ? lookaheadDays : 14;
  if (Array.isArray(deletedPastIds) && deletedPastIds.length > 0) deletePastBacktestRows_(deletedPastIds);
  if (Array.isArray(deletedLogIds) && deletedLogIds.length > 0) deleteMatchLogRows_(deletedLogIds);
  if (Array.isArray(incomingPastRows) && incomingPastRows.length > 0) pushPastBacktestToSheet(incomingPastRows);
  if (Array.isArray(incomingMatchLogs) && incomingMatchLogs.length > 0) pushMatchLogsToSheet(incomingMatchLogs, true);
  var existing = readExistingFixtures_();
  if (forceSync || existing.length === 0) return syncAllApiFixtures(days);
  var lastApiMs = getLastSyncMs_();
  var nowMs = Date.now();
  return {
    ok: true, version: VERSION, mode: "sheet", sheetOnly: true, cached: true,
    total: existing.length, count: existing.length, lastSyncMs: nowMs, lastApiSyncMs: lastApiMs,
    fixtures: existing, pastRows: getPastBacktestRows_(), deletedPastIds: getDeletedPastIdsList_(), matchLogs: getMatchLogRows_(),
    message: VERSION + " Sheet-Only Smart Sync: " + existing.length + " fixtures (0 API quota)"
  };
}

function dailyMorningRoutine() {
  var syncRes = null;
  var fillRes = null;
  try {
    syncRes = syncAllApiFixtures();
  } catch (e) {
    Logger.log("dailyMorningRoutine syncAllApiFixtures error: " + e);
  }
  try {
    fillRes = withSheetWriteLock_(function () {
      return autoFillPendingCornersFromApiFootball_(6);
    });
  } catch (e) {
    Logger.log("dailyMorningRoutine autoFillCorners error: " + e);
  }
  Logger.log(
    "dailyMorningRoutine (" + VERSION + ") done | fixtures=" +
    (syncRes && syncRes.fixtures ? syncRes.fixtures.length : "err") +
    " | autoFill=" + (fillRes && fillRes.ok ? (fillRes.filled + "/" + fillRes.checked) : "err")
  );
  return { ok: true, version: VERSION, sync: syncRes, autoFill: fillRes };
}

function setupDailyMorningTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    var fn = triggers[i].getHandlerFunction();
    if (fn === "dailyMorningRoutine" || fn === "syncAllApiFixtures" || fn === "syncFixturesFromFootballData") {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger("dailyMorningRoutine").timeBased().inTimezone(TIMEZONE).everyDays(1).atHour(6).create();
  Logger.log("Installed daily 06:00-07:00 ICT trigger for dailyMorningRoutine (syncAllApiFixtures + autoFillCorners).");
}

function formatAllSheetsTheme() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var fSh = ss.getSheetByName(SHEET_FIXTURES);
  if (fSh && fSh.getLastRow() >= 1) styleSheetToMatchPeers_(fSh, Math.max(0, fSh.getLastRow() - 1), FIXTURE_HEADERS.length, "fixtures", null);
  var pSh = ss.getSheetByName(SHEET_PAST);
  if (pSh && pSh.getLastRow() >= 1) styleSheetToMatchPeers_(pSh, Math.max(0, pSh.getLastRow() - 1), PAST_HEADERS.length, "past", null);
  getOrCreateSheetWithHeaders_(SHEET_MATCHLOG, MATCHLOG_HEADERS);
  writeMatchLogRows_(getMatchLogRows_());
  Logger.log("Applied unified peer theme across sheets.");
}

function resetAndSyncApiFixtures(lookaheadDays) {
  var days = (typeof lookaheadDays === "number" && lookaheadDays > 0) ? lookaheadDays : 14;
  var sh = getOrCreateFixturesSheet_();
  sh.clearContents();
  sh.getRange(1, 1, 2, FIXTURE_HEADERS.length).setNumberFormat("@");
  sh.getRange(1, 1, 1, FIXTURE_HEADERS.length).setValues([FIXTURE_HEADERS]);

  var fdRows = fetchFootballDataFixtures_(days);
  var apifbRows = fetchApiFootballFixtures_(2);
  var oldbRows = fetchOpenLigaGermanFixtures_(getCurrentEuropeanSeasonYear_(), days);
  var merged = mergeFixturesWithPriority_([], fdRows.concat(apifbRows, oldbRows));
  var savedRows = writeFixturesToSheet_(merged);
  var syncMs = setLastSyncMs_(Date.now());

  var msg = VERSION + " API-First Reset complete: fd=" + fdRows.length +
    " | apifb=" + apifbRows.length +
    " | oldb=" + oldbRows.length +
    " | total=" + savedRows.length;
  Logger.log(msg);
  return {
    ok: true,
    version: VERSION,
    mode: "reset",
    fd: fdRows.length,
    apifb: apifbRows.length,
    oldb: oldbRows.length,
    total: savedRows.length,
    count: savedRows.length,
    lastSyncMs: syncMs,
    fixtures: savedRows,
    pastRows: getPastBacktestRows_(),
    deletedPastIds: getDeletedPastIdsList_(),
    matchLogs: getMatchLogRows_(),
    message: msg
  };
}

function syncFixturesFromFootballData() {
  return syncAllApiFixtures(14);
}

function inferSource_(id, source) {
  var src = String(source || "").trim().toLowerCase();
  if (src === "manual" || src === "fd" || src === "apifb" || src === "oldb") return src;
  var s = String(id || "");
  if (s.indexOf("manual_") === 0) return "manual";
  if (s.indexOf("apifb_") === 0) return "apifb";
  if (s.indexOf("oldb_") === 0) return "oldb";
  return "fd";
}

function getSourceRank_(id, source) {
  var src = inferSource_(id, source);
  return SOURCE_PRIORITY[src] || 0;
}

function getCurrentEuropeanSeasonYear_() {
  var now = new Date();
  var yr = Number(Utilities.formatDate(now, TIMEZONE, "yyyy"));
  var mo = Number(Utilities.formatDate(now, TIMEZONE, "MM"));
  return (mo < 7) ? (yr - 1) : yr;
}

function normalizeApiTeamName_(name) {
  return String(name || "")
    .replace(/\b(FC|SC|CF|AC|AS|SSC|RC|SV|VfB|FSV|1\.)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normTeamKey_(name) {
  return normalizeApiTeamName_(name)
    .toLowerCase()
    .replace(/\b(04|05|07|09)\b/g, " ")
    .replace(/[^a-z0-9-]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function buildMatchDedupKey_(row) {
  var lg = String((row && row.league) || "").toLowerCase().trim();
  var dg = String((row && row.dateGroup) || "").trim();
  var h = normTeamKey_(row && row.home);
  var a = normTeamKey_(row && row.away);
  return lg + "|" + dg + "|" + h + "|" + a;
}

function normalizeDateGroupCell_(val, fallbackIso) {
  if (val instanceof Date && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, TIMEZONE, "yyyy-MM-dd");
  }
  var s = String(val || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (s) {
    var parsed = new Date(s);
    if (!isNaN(parsed.getTime())) {
      return Utilities.formatDate(parsed, TIMEZONE, "yyyy-MM-dd");
    }
  }
  if (fallbackIso) {
    var fb = new Date(String(fallbackIso));
    if (!isNaN(fb.getTime())) {
      return Utilities.formatDate(fb, TIMEZONE, "yyyy-MM-dd");
    }
  }
  return s;
}

function normalizeTimeCell_(val, fallbackIso) {
  if (val instanceof Date && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, TIMEZONE, "HH:mm");
  }
  var s = String(val || "").trim();
  var m = s.match(/^(\d{1,2}):(\d{2})/);
  if (m) {
    return ("0" + m[1]).slice(-2) + ":" + m[2];
  }
  if (s) {
    var parsed = new Date(s);
    if (!isNaN(parsed.getTime())) {
      return Utilities.formatDate(parsed, TIMEZONE, "HH:mm");
    }
  }
  if (fallbackIso) {
    var fb = new Date(String(fallbackIso));
    if (!isNaN(fb.getTime())) {
      return Utilities.formatDate(fb, TIMEZONE, "HH:mm");
    }
  }
  return s;
}

function normalizeThaiDateCell_(val, fallbackIso, dateGroup) {
  if (val instanceof Date && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, TIMEZONE, "dd/MM (EEE)");
  }
  var s = String(val || "").trim();
  if (/^\d{2}\/\d{2}/.test(s)) return s;
  var ref = fallbackIso || dateGroup || s;
  if (ref) {
    var parsed = new Date(String(ref));
    if (!isNaN(parsed.getTime())) {
      return Utilities.formatDate(parsed, TIMEZONE, "dd/MM (EEE)");
    }
  }
  return s;
}

function normalizeIsoCell_(val, dateGroup, thaiTime) {
  if (val instanceof Date && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss'+07:00'");
  }
  var s = String(val || "").trim();
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return s;
  if (s) {
    var parsed = new Date(s);
    if (!isNaN(parsed.getTime())) {
      return Utilities.formatDate(parsed, TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss'+07:00'");
    }
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateGroup) && /^\d{2}:\d{2}$/.test(thaiTime)) {
    return dateGroup + "T" + thaiTime + ":00+07:00";
  }
  return s;
}

function getFdApiKey_() {
  var key = (PropertiesService.getScriptProperties().getProperty(PROP_FD_KEY) || "").trim();
  if (!key) {
    throw new Error("Missing Script Property: " + PROP_FD_KEY + ". Add it in Project Settings (gear icon) > Script Properties.");
  }
  return key;
}

function setFdApiKey(apiKey) {
  var clean = String(apiKey || "").trim();
  if (!clean) {
    Logger.log("Skipped setFdApiKey: no key argument provided (existing Script Property preserved).");
    return;
  }
  PropertiesService.getScriptProperties().setProperty(PROP_FD_KEY, clean);
  Logger.log("Saved " + PROP_FD_KEY + " successfully.");
}

function getApiFootballKey_() {
  var props = PropertiesService.getScriptProperties();
  return (props.getProperty(PROP_APIFB_KEY) || "").trim();
}

function setApiFootballKey(apiKey) {
  var clean = String(apiKey || "").trim();
  if (!clean) {
    Logger.log("Skipped setApiFootballKey: no key argument provided (existing Script Property preserved).");
    return;
  }
  PropertiesService.getScriptProperties().setProperty(PROP_APIFB_KEY, clean);
  Logger.log("Saved " + PROP_APIFB_KEY + " successfully.");
}

function getLastSyncMs_() {
  var raw = PropertiesService.getScriptProperties().getProperty(PROP_LAST_SYNC);
  var num = Number(raw || 0);
  return (isFinite(num) && num > 0) ? num : 0;
}

function setLastSyncMs_(ms) {
  var val = String(ms || Date.now());
  PropertiesService.getScriptProperties().setProperty(PROP_LAST_SYNC, val);
  return Number(val);
}

function getOrCreateFixturesSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_FIXTURES);
  if (!sh) {
    sh = ss.insertSheet(SHEET_FIXTURES);
  }
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, FIXTURE_HEADERS.length).setNumberFormat("@").setValues([FIXTURE_HEADERS]);
  }
  return sh;
}

function readExistingFixtures_() {
  var sh = getOrCreateFixturesSheet_();
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return [];

  var values = sh.getRange(2, 1, lastRow - 1, FIXTURE_HEADERS.length).getValues();
  return values.map(function (r) {
    var rawId = String(r[0] || "").trim();
    var rawIso = r[5];
    var dg = normalizeDateGroupCell_(r[2], rawIso);
    var tm = normalizeTimeCell_(r[4], rawIso);
    var iso = normalizeIsoCell_(rawIso, dg, tm);
    var thDate = normalizeThaiDateCell_(r[3], iso, dg);
    var src = inferSource_(rawId, r[8]);
    var upd = (r[9] instanceof Date && !isNaN(r[9].getTime()))
      ? r[9].toISOString()
      : String(r[9] || "").trim();

    return {
      id: rawId,
      league: String(r[1] || "").trim(),
      dateGroup: dg,
      thaiDate: thDate,
      thaiTime: tm,
      kickoffISO: iso,
      home: String(r[6] || "").trim(),
      away: String(r[7] || "").trim(),
      source: src,
      updatedAt: upd
    };
  }).filter(function (row) {
    return row.home && row.away;
  });
}

function writeFixturesToSheet_(rows) {
  var sh = getOrCreateFixturesSheet_();
  var nowIso = new Date().toISOString();

  var sorted = (rows || []).slice().sort(function (a, b) {
    var cmp = String(a.kickoffISO || "").localeCompare(String(b.kickoffISO || ""));
    if (cmp !== 0) return cmp;
    return String(a.league || "").localeCompare(String(b.league || ""));
  });

  var normalizedObjects = [];
  var output = sorted.map(function (r) {
    var src = inferSource_(r.id, r.source);
    var upd = r.updatedAt || nowIso;
    var cleanObj = {
      id: String(r.id || ""),
      league: String(r.league || ""),
      dateGroup: String(r.dateGroup || ""),
      thaiDate: String(r.thaiDate || ""),
      thaiTime: String(r.thaiTime || ""),
      kickoffISO: String(r.kickoffISO || ""),
      home: String(r.home || ""),
      away: String(r.away || ""),
      source: src,
      updatedAt: upd
    };
    normalizedObjects.push(cleanObj);
    return [
      cleanObj.id,
      cleanObj.league,
      cleanObj.dateGroup,
      cleanObj.thaiDate,
      cleanObj.thaiTime,
      cleanObj.kickoffISO,
      cleanObj.home,
      cleanObj.away,
      cleanObj.source,
      cleanObj.updatedAt
    ];
  });

  sh.clearContents();
  var totalRowsToFormat = Math.max(output.length + 1, 2);
  sh.getRange(1, 1, totalRowsToFormat, FIXTURE_HEADERS.length).setNumberFormat("@");
  sh.getRange(1, 1, 1, FIXTURE_HEADERS.length).setValues([FIXTURE_HEADERS]);
  if (output.length > 0) {
    sh.getRange(2, 1, output.length, FIXTURE_HEADERS.length).setValues(output);
  }
  styleSheetToMatchPeers_(sh, output.length, FIXTURE_HEADERS.length, "fixtures", output);
  return normalizedObjects;
}

function mergeFixturesWithPriority_(existingRows, incomingRows) {
  var byKey = {};
  var order = [];
  // Keep recent 7 days of API fixtures so finished matches remain available for Past grading
  var cutoffStr = Utilities.formatDate(
    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    TIMEZONE,
    "yyyy-MM-dd"
  );

  function upsert(row, isExisting) {
    if (!row || !row.home || !row.away) return;
    var src = inferSource_(row.id, row.source);
    if (isExisting && src !== "manual" && row.dateGroup && row.dateGroup < cutoffStr) {
      return;
    }
    var key = buildMatchDedupKey_(row);
    var rank = getSourceRank_(row.id, src);

    if (!byKey[key]) {
      byKey[key] = row;
      order.push(key);
      return;
    }

    var current = byKey[key];
    var currentRank = getSourceRank_(current.id, current.source);

    if (currentRank === SOURCE_PRIORITY.manual && src !== "manual") return;
    if (rank > currentRank) {
      byKey[key] = row;
    } else if (rank === currentRank && row.kickoffISO) {
      byKey[key] = row;
    }
  }

  (existingRows || []).forEach(function (r) { upsert(r, true); });
  (incomingRows || []).forEach(function (r) { upsert(r, false); });

  return order.map(function (k) { return byKey[k]; });
}

function fetchFootballDataFixtures_(lookaheadDays) {
  var days = (typeof lookaheadDays === "number" && lookaheadDays > 0) ? lookaheadDays : 14;
  var apiKey = getFdApiKey_();
  var now = new Date();
  var dateFrom = Utilities.formatDate(now, TIMEZONE, "yyyy-MM-dd");
  var dateTo = Utilities.formatDate(
    new Date(now.getTime() + days * 24 * 60 * 60 * 1000),
    TIMEZONE,
    "yyyy-MM-dd"
  );

  var out = [];
  for (var i = 0; i < FD_COMPETITIONS.length; i++) {
    var comp = FD_COMPETITIONS[i];
    var url = "https://api.football-data.org/v4/competitions/" + comp.code +
      "/matches?status=SCHEDULED,TIMED&dateFrom=" + dateFrom + "&dateTo=" + dateTo;

    try {
      var res = UrlFetchApp.fetch(url, {
        method: "get",
        muteHttpExceptions: true,
        headers: { "X-Auth-Token": apiKey }
      });
      var code = res.getResponseCode();
      if (code !== 200) {
        Logger.log("FD warning (" + comp.code + "): HTTP " + code);
        continue;
      }

      var json = JSON.parse(res.getContentText() || "{}");
      var matches = json.matches || [];

      for (var j = 0; j < matches.length; j++) {
        var m = matches[j];
        if (!m.utcDate) continue;
        var dt = new Date(m.utcDate);
        if (!isFinite(dt.getTime())) continue;

        var hName = normalizeApiTeamName_(m.homeTeam && (m.homeTeam.shortName || m.homeTeam.name));
        var aName = normalizeApiTeamName_(m.awayTeam && (m.awayTeam.shortName || m.awayTeam.name));
        if (!hName || !aName) continue;

        out.push({
          id: "fd_" + comp.league + "_" + m.id,
          league: comp.league,
          dateGroup: Utilities.formatDate(dt, TIMEZONE, "yyyy-MM-dd"),
          thaiDate: Utilities.formatDate(dt, TIMEZONE, "dd/MM (EEE)"),
          thaiTime: Utilities.formatDate(dt, TIMEZONE, "HH:mm"),
          kickoffISO: Utilities.formatDate(dt, TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss'+07:00'"),
          home: hName,
          away: aName,
          source: "fd",
          updatedAt: new Date().toISOString()
        });
      }
      Utilities.sleep(250);
    } catch (err) {
      Logger.log("FD error (" + comp.code + "): " + err);
    }
  }
  return out;
}

function fetchOpenLigaGermanFixtures_(season, lookaheadDays) {
  var days = (typeof lookaheadDays === "number" && lookaheadDays > 0) ? lookaheadDays : 14;
  var now = new Date();
  var startMs = now.getTime() - 2 * 60 * 60 * 1000;
  var endMs = now.getTime() + days * 24 * 60 * 60 * 1000;
  var yr = String(season || getCurrentEuropeanSeasonYear_());

  var out = [];
  for (var i = 0; i < OLDB_TARGETS.length; i++) {
    var t = OLDB_TARGETS[i];
    var url = "https://api.openligadb.de/getmatchdata/" + t.shortcut + "/" + yr;

    try {
      var res = UrlFetchApp.fetch(url, { method: "get", muteHttpExceptions: true });
      if (res.getResponseCode() !== 200) continue;
      var matches = JSON.parse(res.getContentText() || "[]");

      for (var j = 0; j < matches.length; j++) {
        var m = matches[j];
        if (m.matchIsFinished) continue;

        var isoStr = m.matchDateTimeUTC || m.matchDateTime;
        if (!isoStr) continue;
        var dt = new Date(isoStr);
        var ts = dt.getTime();
        if (!isFinite(ts) || ts < startMs || ts > endMs) continue;

        var hName = normalizeApiTeamName_(m.team1 && (m.team1.teamName || m.team1.shortName));
        var aName = normalizeApiTeamName_(m.team2 && (m.team2.teamName || m.team2.shortName));
        if (!hName || !aName) continue;

        out.push({
          id: "oldb_" + t.league + "_" + m.matchID,
          league: t.league,
          dateGroup: Utilities.formatDate(dt, TIMEZONE, "yyyy-MM-dd"),
          thaiDate: Utilities.formatDate(dt, TIMEZONE, "dd/MM (EEE)"),
          thaiTime: Utilities.formatDate(dt, TIMEZONE, "HH:mm"),
          kickoffISO: Utilities.formatDate(dt, TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss'+07:00'"),
          home: hName,
          away: aName,
          source: "oldb",
          updatedAt: new Date().toISOString()
        });
      }
    } catch (err) {
      Logger.log("OpenLigaDB warning (" + t.shortcut + "): " + err);
    }
  }
  return out;
}

/**
 * Fetch extra 18 leagues/cups from API-Football (v3) by date (max 2 days = today + tomorrow for Free Plan)
 */
function fetchApiFootballFixtures_(lookaheadDays) {
  var apiKey = getApiFootballKey_();
  if (!apiKey) {
    Logger.log("API_FOOTBALL_KEY not set — skipping API-Football extra leagues.");
    return [];
  }
  var days = Math.min(Math.max(Number(lookaheadDays) || 2, 1), 2);
  var now = new Date();
  var nowIso = now.toISOString();
  var out = [];

  for (var d = 0; d < days; d++) {
    var dt = new Date(now.getTime() + d * 86400000);
    var dateStr = Utilities.formatDate(dt, TIMEZONE, "yyyy-MM-dd");
    var url = "https://v3.football.api-sports.io/fixtures?date=" + dateStr + "&timezone=" + encodeURIComponent(TIMEZONE);

    try {
      var res = UrlFetchApp.fetch(url, {
        method: "get",
        headers: { "x-apisports-key": apiKey },
        muteHttpExceptions: true
      });
      captureApiFootballQuotaFromResponse_(res);
      if (res.getResponseCode() !== 200) {
        Logger.log("API-Football HTTP " + res.getResponseCode() + " for " + dateStr);
        continue;
      }
      var json = JSON.parse(res.getContentText() || "{}");
      if (json.errors && Object.keys(json.errors).length > 0) {
        Logger.log("API-Football notice (" + dateStr + "): " + JSON.stringify(json.errors));
      }
      var list = json.response || [];
      for (var i = 0; i < list.length; i++) {
        var item = list[i];
        var lgIdNum = item.league && item.league.id;
        var mappedLeague = API_FOOTBALL_LEAGUES[lgIdNum];
        if (!mappedLeague) continue;

        var statusShort = item.fixture && item.fixture.status ? String(item.fixture.status.short || "") : "";
        if (["FT", "AET", "PEN", "PST", "CANC", "ABD"].indexOf(statusShort) !== -1) continue;

        var isoRaw = item.fixture && item.fixture.date;
        if (!isoRaw) continue;
        var kDate = new Date(isoRaw);
        if (isNaN(kDate.getTime())) continue;

        var dg = Utilities.formatDate(kDate, TIMEZONE, "yyyy-MM-dd");
        var thDate = Utilities.formatDate(kDate, TIMEZONE, "dd/MM (EEE)");
        var thTime = Utilities.formatDate(kDate, TIMEZONE, "HH:mm");
        var thIso = Utilities.formatDate(kDate, TIMEZONE, "yyyy-MM-dd'T'HH:mm:ss'+07:00'");

        var homeName = normalizeApiTeamName_(item.teams && item.teams.home ? item.teams.home.name : "");
        var awayName = normalizeApiTeamName_(item.teams && item.teams.away ? item.teams.away.name : "");
        if (!homeName || !awayName) continue;

        out.push({
          id: "apifb_" + item.fixture.id,
          league: mappedLeague,
          dateGroup: dg,
          thaiDate: thDate,
          thaiTime: thTime,
          kickoffISO: thIso,
          home: homeName,
          away: awayName,
          source: "apifb",
          updatedAt: nowIso
        });
      }
      Utilities.sleep(250);
    } catch (err) {
      Logger.log("API-Football error on " + dateStr + ": " + err);
    }
  }
  return out;
}

function pushManualFixtures(manualRows) {
  var existing = readExistingFixtures_();
  var nowIso = new Date().toISOString();
  var normalized = (manualRows || []).map(function (r, idx) {
    var id = String(r.id || "");
    if (id.indexOf("manual_") !== 0) {
      id = "manual_" + Date.now() + "_" + idx;
    }
    var dg = normalizeDateGroupCell_(r.dateGroup, r.kickoffISO);
    var tm = normalizeTimeCell_(r.thaiTime, r.kickoffISO);
    var iso = normalizeIsoCell_(r.kickoffISO, dg, tm);
    var thDate = normalizeThaiDateCell_(r.thaiDate, iso, dg);
    return {
      id: id,
      league: String(r.league || "custom").trim(),
      dateGroup: dg,
      thaiDate: thDate,
      thaiTime: tm,
      kickoffISO: iso,
      home: normalizeApiTeamName_(r.home),
      away: normalizeApiTeamName_(r.away),
      source: "manual",
      updatedAt: nowIso
    };
  }).filter(function (r) { return r.home && r.away; });

  var merged = mergeFixturesWithPriority_(existing, normalized);
  var savedRows = writeFixturesToSheet_(merged);
  return {
    ok: true,
    version: VERSION,
    pushed: normalized.length,
    total: savedRows.length,
    count: savedRows.length,
    fixtures: savedRows
  };
}

function withSheetWriteLock_(fn) {
  var lock = LockService.getScriptLock();
  var acquired = lock.tryLock(20000);
  if (!acquired) {
    return { ok: false, version: VERSION, error: "Google Sheet is busy with another sync — please retry in a few seconds." };
  }
  try {
    return fn();
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function handleActionRequest_(action, days, force, manualFixtures, extraBody) {
  var bodyObj = extraBody || {};
  var act = String(action || "fixtures").trim();
  var lookahead = (typeof days === "number" && isFinite(days) && days > 0) ? days : 14;

  if (act === "ping" || act === "status") {
    return {
      ok: true,
      version: VERSION,
      hasFdKey: Boolean((PropertiesService.getScriptProperties().getProperty(PROP_FD_KEY) || "").trim()),
      hasApiFbKey: Boolean(getApiFootballKey_()),
      lastSyncMs: getLastSyncMs_()
    };
  }
  if (act === "sync" || act === "syncFixtures" || act === "forceSync") {
    return withSheetWriteLock_(function () { return syncAllApiFixtures(lookahead); });
  }
  if (act === "smartSync") {
    return withSheetWriteLock_(function () {
      return smartSyncFixtures(lookahead, Boolean(force), bodyObj.pastRows || null, bodyObj.matchLogs || null, bodyObj.deletedPastIds || null, bodyObj.deletedLogIds || null);
    });
  }
  if (act === "formatSheets") {
    return withSheetWriteLock_(function () {
      formatAllSheetsTheme();
      return { ok: true, version: VERSION, formatted: true };
    });
  }
  if (act === "resetSync" || act === "reset") {
    return withSheetWriteLock_(function () { return resetAndSyncApiFixtures(lookahead); });
  }
  if (act === "pushManual" || act === "manual") {
    return withSheetWriteLock_(function () { return pushManualFixtures(manualFixtures || []); });
  }
  if (act === "pastBacktest" || act === "getPast") {
    var pRows = getPastBacktestRows_();
    return { ok: true, version: VERSION, count: pRows.length, rows: pRows, deletedPastIds: getDeletedPastIdsList_(), lastSyncMs: getLastSyncMs_() };
  }
  if (act === "pushPast") {
    return withSheetWriteLock_(function () { return pushPastBacktestToSheet(manualFixtures || []); });
  }
  if (act === "deletePast") {
    return withSheetWriteLock_(function () { return deletePastBacktestRows_(manualFixtures || []); });
  }
  if (act === "autoFillCorners") {
    return withSheetWriteLock_(function () {
      if (Array.isArray(manualFixtures) && manualFixtures.length > 0) {
        pushPastBacktestToSheet(manualFixtures);
      }
      return autoFillPendingCornersFromApiFootball_(Number(bodyObj.maxMatches) || 6);
    });
  }
    if (act === "unhidePast") {
    return withSheetWriteLock_(function () {
      removeDeletedPastKeys_(manualFixtures || []);
      return { ok: true, version: VERSION, deletedPastIds: getDeletedPastIdsList_() };
    });
  }
  if (act === "clearPast") {
    return withSheetWriteLock_(function () { return clearSheetKeepHeaders_(SHEET_PAST, PAST_HEADERS); });
  }
  if (act === "matchLogs" || act === "getMatchLog") {
    var mRows = getMatchLogRows_();
    return { ok: true, version: VERSION, count: mRows.length, rows: mRows, lastSyncMs: getLastSyncMs_() };
  }
  if (act === "pushMatchLog") {
    return withSheetWriteLock_(function () { return pushMatchLogsToSheet(manualFixtures || []); });
  }
  if (act === "deleteMatchLog") {
    return withSheetWriteLock_(function () { return deleteMatchLogRows_(manualFixtures || []); });
  }
  if (act === "clearMatchLog") {
    return withSheetWriteLock_(function () { return clearSheetKeepHeaders_(SHEET_MATCHLOG, MATCHLOG_HEADERS); });
  }
  var rows = readExistingFixtures_();
  return {
    ok: true,
    version: VERSION,
    mode: "read",
    total: rows.length,
    count: rows.length,
    lastSyncMs: getLastSyncMs_(),
    fixtures: rows,
    pastRows: getPastBacktestRows_(),
    deletedPastIds: getDeletedPastIdsList_(),
    matchLogs: getMatchLogRows_()
  };
}

function doGet(e) {
  var params = (e && e.parameter) || {};
  var callback = params.callback ? String(params.callback).trim() : "";
  try {
    var action = params.action || "fixtures";
    var days = Number(params.days || params.lookaheadDays || 14);
    var force = (String(params.force || "") === "1" || String(params.force || "").toLowerCase() === "true");
    var result = handleActionRequest_(action, days, force, null, null);
    return jsonResponse_(result, callback);
  } catch (err) {
    return jsonResponse_({ ok: false, version: VERSION, error: String(err) }, callback);
  }
}

function doPost(e) {
  var params = (e && e.parameter) || {};
  var callback = params.callback ? String(params.callback).trim() : "";
  try {
    var rawBody = (e && e.postData && e.postData.contents) || "";
    var body = {};
    if (rawBody) {
      try {
        body = JSON.parse(rawBody);
      } catch (parseErr) {
        if (params.payload) {
          body = JSON.parse(params.payload);
        }
      }
    } else if (params.payload) {
      body = JSON.parse(params.payload);
    }

    var action = body.action || params.action || "fixtures";
    var days = Number(body.lookaheadDays || body.days || params.days || 14);
    var force = Boolean(body.force) || String(params.force || "") === "1";
    var fixtures = body.fixtures || body.rows || [];
    var result = handleActionRequest_(action, days, force, fixtures, body);
    return jsonResponse_(result, callback);
  } catch (err) {
    return jsonResponse_({ ok: false, version: VERSION, error: String(err) }, callback);
  }
}

function captureApiFootballQuotaFromResponse_(res) {
  try {
    if (!res || typeof res.getAllHeaders !== "function") return null;
    var headers = res.getAllHeaders() || {};
    var rem = null;
    var lim = null;
    for (var k in headers) {
      if (!Object.prototype.hasOwnProperty.call(headers, k)) continue;
      var lk = String(k || "").toLowerCase();
      if (lk === "x-ratelimit-requests-remaining" || lk === "x-ratelimit-remaining") {
        rem = Number(headers[k]);
      } else if (lk === "x-ratelimit-requests-limit" || lk === "x-ratelimit-limit") {
        lim = Number(headers[k]);
      }
    }
    if (rem !== null && isFinite(rem)) {
      var snap = {
        remaining: Math.max(0, Math.round(rem)),
        limit: (lim !== null && isFinite(lim) && lim > 0) ? Math.round(lim) : 100,
        updatedAtMs: Date.now()
      };
      PropertiesService.getScriptProperties().setProperty(PROP_APIFB_QUOTA, JSON.stringify(snap));
      return snap;
    }
  } catch (e) {}
  return null;
}

function getSavedApiFootballQuota_() {
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(PROP_APIFB_QUOTA);
    if (!raw) return null;
    var parsed = JSON.parse(raw);
    if (parsed && isFinite(Number(parsed.remaining))) {
      var lim = Number(parsed.limit) > 0 ? Math.round(Number(parsed.limit)) : 100;
      var updMs = Number(parsed.updatedAtMs || 0);
      var savedUtc = updMs > 0 ? new Date(updMs).toISOString().slice(0, 10) : "";
      var todayUtc = new Date().toISOString().slice(0, 10);
      if (savedUtc && savedUtc < todayUtc) {
        return { remaining: lim, limit: lim, updatedAtMs: Date.now(), rolledOver: true };
      }
      return parsed;
    }
  } catch (e) {}
  return null;
}

function jsonResponse_(obj, callback) {
  if (obj && typeof obj === "object" && obj.ok && obj.apiFootballQuota === undefined) {
    var savedQuota = getSavedApiFootballQuota_();
    if (savedQuota) obj.apiFootballQuota = savedQuota;
  }
  var payload = JSON.stringify(obj);
  if (callback && /^[a-zA-Z_$][0-9a-zA-Z_$.]*$/.test(callback)) {
    return ContentService
      .createTextOutput(callback + "(" + payload + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(payload)
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================================================
// v85.8 Bet Ledger (MatchLog) & Backtest (Past_Backtest) 2-Way Sheet Storage
// ============================================================================

var MATCHLOG_HEADERS = [
  "logId",
  "date",
  "match",
  "marketLabel",
  "lambda",
  "probPct",
  "odds",
  "evPct",
  "stake",
  "result",
  "pnl",
  "note",
  "updatedAt"
];

var PAST_HEADERS = [
  "id",
  "dateGroup",
  "thaiDate",
  "thaiTime",
  "league",
  "home",
  "away",
  "scanLine",
  "expLambda",
  "fairLine",
  "modelSide",
  "modelProbPct",
  "tier",
  "actualCorners",
  "result",
  "errorVsLambda",
  "updatedAt"
];

function getOrCreateSheetWithHeaders_(sheetName, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(sheetName);
  if (!sh) {
    sh = ss.insertSheet(sheetName);
  }
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setNumberFormat("@").setValues([headers]);
  }
  return sh;
}

function clearSheetKeepHeaders_(sheetName, headers) {
  var sh = getOrCreateSheetWithHeaders_(sheetName, headers);
  sh.clearContents();
  sh.getRange(1, 1, 2, headers.length).setNumberFormat("@");
  sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  return { ok: true, version: VERSION, cleared: sheetName };
}

function buildHeaderIndexMap_(headerRow) {
  var map = {};
  for (var i = 0; i < (headerRow || []).length; i++) {
    var key = String(headerRow[i] || "").trim().toLowerCase();
    if (key && map[key] === undefined) {
      map[key] = i;
    }
  }
  return map;
}

function cellByHeader_(row, hMap, keyName, fallbackIdx) {
  var k = String(keyName || "").toLowerCase();
  if (hMap && hMap[k] !== undefined) {
    return row[hMap[k]];
  }
  if (typeof fallbackIdx === "number" && fallbackIdx >= 0 && fallbackIdx < row.length) {
    return row[fallbackIdx];
  }
  return "";
}

function computeBetPnlNumber_(stake, odds, result) {
  var st = Math.max(0, Number(stake) || 0);
  var od = Math.max(1, Number(odds) || 1);
  var res = String(result || "pending").toLowerCase();
  if (res === "won") return Number((st * (od - 1)).toFixed(2));
  if (res === "lost") return Number((-st).toFixed(2));
  if (res === "push") return 0;
  return "";
}

function getMatchLogRows_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_MATCHLOG);
  if (!sh || sh.getLastRow() < 2) return [];

  var lastCol = Math.max(sh.getLastColumn(), MATCHLOG_HEADERS.length);
  var allVals = sh.getRange(1, 1, sh.getLastRow(), lastCol).getValues();
  var hMap = buildHeaderIndexMap_(allVals[0]);
  var hasLogIdCol = (hMap["logid"] !== undefined);

  var out = [];
  for (var i = 1; i < allVals.length; i++) {
    var r = allVals[i];
    var dt = normalizeDateGroupCell_(cellByHeader_(r, hMap, "date", hasLogIdCol ? 1 : 0), "");
    var matchStr = String(cellByHeader_(r, hMap, "match", hasLogIdCol ? 2 : 1) || "").trim();
    var mktStr = String(cellByHeader_(r, hMap, "marketLabel", hasLogIdCol ? 3 : 2) || "").trim();
    if (!matchStr) continue;

    var rawId = hasLogIdCol ? String(cellByHeader_(r, hMap, "logId", 0) || "").trim() : "";
    var lid = rawId || ("sheetlog_" + dt + "_" + matchStr + "_" + mktStr).replace(/\s+/g, "_");
    var lam = Number(cellByHeader_(r, hMap, "lambda", hasLogIdCol ? 4 : 3)) || 0;
    var prob = Number(cellByHeader_(r, hMap, "probPct", hasLogIdCol ? 5 : 4)) || 0;
    var odds = Number(cellByHeader_(r, hMap, "odds", hasLogIdCol ? 6 : 5)) || 1.9;
    var ev = Number(cellByHeader_(r, hMap, "evPct", hasLogIdCol ? 7 : 6)) || 0;
    var stake = Number(cellByHeader_(r, hMap, "stake", hasLogIdCol ? 8 : 7)) || 0;
    var resRaw = String(cellByHeader_(r, hMap, "result", hasLogIdCol ? 9 : 8) || "pending").trim().toLowerCase();
    var res = (["pending", "won", "lost", "push"].indexOf(resRaw) !== -1) ? resRaw : "pending";
    var note = String(cellByHeader_(r, hMap, "note", hasLogIdCol ? 11 : 9) || "").trim();
    var updCell = cellByHeader_(r, hMap, "updatedAt", -1);
    var upd = (updCell instanceof Date && !isNaN(updCell.getTime())) ? updCell.toISOString() : String(updCell || "").trim();

    out.push({
      logId: lid,
      date: dt,
      match: matchStr,
      marketLabel: mktStr,
      lambda: Number(lam.toFixed(2)),
      probPct: Number(prob.toFixed(1)),
      odds: Number(odds.toFixed(2)),
      evPct: Number(ev.toFixed(2)),
      stake: Math.round(stake),
      result: res,
      pnl: computeBetPnlNumber_(stake, odds, res),
      note: note,
      updatedAt: upd
    });
  }
  return out;
}


function detectPeerHeaderTheme_(ss, excludeSheetName) {
  var candidates = [SHEET_PAST, SHEET_FIXTURES, SHEET_MATCHLOG];
  var theme = { headerBg: "#1e293b", headerFg: "#f8fafc", fontFamily: "Arial", headerSize: 10, bodySize: 10, headerHeight: 32, evenRowBg: "#ffffff", oddRowBg: "#f8fafc", borderColor: "#e2e8f0" };
  for (var i = 0; i < candidates.length; i++) {
    if (candidates[i] === excludeSheetName) continue;
    var ref = ss.getSheetByName(candidates[i]);
    if (!ref || ref.getLastRow() < 1) continue;
    try {
      var a1 = ref.getRange(1, 1);
      var bg = String(a1.getBackground() || "").toLowerCase();
      if (a1.getFontFamily()) theme.fontFamily = a1.getFontFamily();
      if (a1.getFontSize() >= 9 && a1.getFontSize() <= 13) theme.headerSize = a1.getFontSize();
      if (bg && bg !== "#ffffff" && bg !== "#fff") { theme.headerBg = bg; theme.headerFg = "#ffffff"; break; }
    } catch (e) {}
  }
  return theme;
}
function styleSheetToMatchPeers_(sh, dataRowCount, colCount, kind, rawRowsMatrix) {
  if (!sh || colCount < 1) return;
  try {
    var theme = detectPeerHeaderTheme_(sh.getParent(), sh.getName());
    sh.setFrozenRows(1);
    sh.setRowHeight(1, theme.headerHeight);
    sh.getRange(1, 1, 1, colCount).setBackground(theme.headerBg).setFontColor(theme.headerFg).setFontFamily(theme.fontFamily).setFontSize(theme.headerSize).setFontWeight("bold").setVerticalAlignment("middle").setHorizontalAlignment("center");
    if (dataRowCount > 0) {
      var bgs = [], fgs = [];
      for (var r = 0; r < dataRowCount; r++) {
        var rowBg = (r % 2 === 0) ? theme.evenRowBg : theme.oddRowBg;
        var rb = [], rf = [];
        var src = (rawRowsMatrix && rawRowsMatrix[r]) ? rawRowsMatrix[r] : null;
        for (var c = 0; c < colCount; c++) {
          var bg = rowBg, fg = "#0f172a";
          if (kind === "matchlog" && src && (c === 9 || c === 10)) {
            var rv = String(src[9] || "pending").toLowerCase();
            if (rv === "won") { bg = "#dcfce7"; fg = "#166534"; }
            else if (rv === "lost") { bg = "#ffe4e6"; fg = "#9f1239"; }
            else if (rv === "push") { bg = "#e2e8f0"; fg = "#334155"; }
            else if (c === 9) { bg = "#fef3c7"; fg = "#92400e"; }
          }
          rb.push(bg); rf.push(fg);
        }
        bgs.push(rb); fgs.push(rf);
      }
      var bodyRng = sh.getRange(2, 1, dataRowCount, colCount);
      var existingFormulas = bodyRng.getFormulas();
      var existingNotes = bodyRng.getNotes();
      bodyRng.setFontFamily(theme.fontFamily).setFontSize(theme.bodySize).setVerticalAlignment("middle").setBackgrounds(bgs).setFontColors(fgs);
      if (kind === "matchlog") {
        for (var fr = 0; fr < dataRowCount; fr++) {
          for (var fc = 0; fc < colCount; fc++) {
            if (existingFormulas[fr] && existingFormulas[fr][fc]) {
              sh.getRange(fr + 2, fc + 1).setFormula(existingFormulas[fr][fc]);
            }
            if (existingNotes[fr] && existingNotes[fr][fc]) {
              sh.getRange(fr + 2, fc + 1).setNote(existingNotes[fr][fc]);
            }
          }
        }
      }
    }
    if (kind === "matchlog") {
      var widths = [145, 98, 215, 185, 74, 78, 68, 76, 82, 88, 86, 220, 168];
      for (var w = 0; w < widths.length; w++) sh.setColumnWidth(w + 1, widths[w]);
    }
  } catch (e) {}
}

function writeMatchLogRows_(rows) {
  var sh = getOrCreateSheetWithHeaders_(SHEET_MATCHLOG, MATCHLOG_HEADERS);
  var nowIso = new Date().toISOString();
  var out = (rows || []).map(function (x) {
    var pnlVal = computeBetPnlNumber_(x.stake, x.odds, x.result);
    return [
      String(x.logId || ""),
      String(x.date || ""),
      String(x.match || ""),
      String(x.marketLabel || ""),
      String(Number(x.lambda || 0).toFixed(2)),
      String(Number(x.probPct || 0).toFixed(1)),
      String(Number(x.odds || 1.9).toFixed(2)),
      String(Number(x.evPct || 0).toFixed(2)),
      String(Math.round(Number(x.stake || 0))),
      String(x.result || "pending"),
      pnlVal === "" ? "" : String(pnlVal),
      String(x.note || ""),
      String(x.updatedAt || nowIso)
    ];
  });

  sh.clearContents();
  var totalFmt = Math.max(out.length + 1, 2);
  sh.getRange(1, 1, totalFmt, MATCHLOG_HEADERS.length).setNumberFormat("@");
  sh.getRange(1, 1, 1, MATCHLOG_HEADERS.length).setValues([MATCHLOG_HEADERS]);
  if (out.length > 0) {
    sh.getRange(2, 1, out.length, MATCHLOG_HEADERS.length).setValues(out);
  }
  styleSheetToMatchPeers_(sh, out.length, MATCHLOG_HEADERS.length, "matchlog", out);
  return out.length;
}

function pushMatchLogsToSheet(incomingRows, isSmartSyncMerge) {
  var existing = getMatchLogRows_();
  var existingById = {};
  existing.forEach(function (row) { if (row && row.logId) existingById[row.logId] = row; });
  var byId = {};
  var order = [];
  var nowIso = new Date().toISOString();
  var upserted = 0;

  (incomingRows || []).forEach(function (r, idx) {
    if (!r || !r.match) return;
    var lid = String(r.logId || ("log_" + (r.date || "") + "_" + r.match + "_" + (r.marketLabel || idx))).trim();
    var resRaw = String(r.result || "pending").trim().toLowerCase();
    var res = (["pending", "won", "lost", "push"].indexOf(resRaw) !== -1) ? resRaw : "pending";
    var prev = existingById[lid];
    var finalUpd = String(r.updatedAt || (prev && prev.updatedAt) || nowIso);
    if (isSmartSyncMerge && prev) {
      var prevNewer = prev.updatedAt && (!r.updatedAt || String(prev.updatedAt) > String(r.updatedAt));
      if ((res === "pending" && prev.result !== "pending" && !r.updatedAt) || prevNewer) {
        res = prev.result;
        finalUpd = prev.updatedAt || finalUpd;
      }
    } else if (!isSmartSyncMerge) {
      finalUpd = nowIso;
    }
    var clean = {
      logId: lid,
      date: normalizeDateGroupCell_(r.date, ""),
      match: String(r.match || "").trim(),
      marketLabel: String(r.marketLabel || "").trim(),
      lambda: Number(r.lambda || 0),
      probPct: Number(r.probPct || 0),
      odds: Number(r.odds || 1.9),
      evPct: Number(r.evPct || 0),
      stake: Math.round(Number(r.stake || 0)),
      result: res,
      pnl: computeBetPnlNumber_(r.stake, r.odds, res),
      note: String(r.note || "").trim(),
      updatedAt: finalUpd
    };
    if (!byId[lid]) {
      order.push(lid);
    }
    byId[lid] = clean;
    upserted++;
  });

  existing.forEach(function (oldRow) {
    if (!oldRow || !oldRow.logId) return;
    if (!byId[oldRow.logId]) {
      byId[oldRow.logId] = oldRow;
      order.push(oldRow.logId);
    }
  });

  var merged = order.map(function (k) { return byId[k]; });
  var total = writeMatchLogRows_(merged);
  return { ok: true, version: VERSION, upserted: upserted, totalRows: total, rows: merged };
}

function deleteMatchLogRows_(targetList) {
  var removeSet = {};
  (targetList || []).forEach(function (item) {
    var id = (typeof item === "string") ? item : (item && item.logId);
    if (id) removeSet[String(id).trim()] = true;
  });
  var remaining = getMatchLogRows_().filter(function (r) { return !removeSet[r.logId]; });
  var total = writeMatchLogRows_(remaining);
  return { ok: true, version: VERSION, totalRows: total, rows: remaining };
}

function parseOptionalActualCorners_(val) {
  if (val === null || val === undefined || val === "") return null;
  var s = String(val).trim();
  if (s === "" || s === "-") return null;
  var n = Number(s);
  if (!isFinite(n) || n < 0 || n > 50) return null;
  return Math.round(n);
}

function getPastBacktestRows_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_PAST);
  if (!sh || sh.getLastRow() < 2) return [];

  var lastCol = Math.max(sh.getLastColumn(), 10);
  var allVals = sh.getRange(1, 1, sh.getLastRow(), lastCol).getValues();
  var hMap = buildHeaderIndexMap_(allVals[0]);

  var out = [];
  for (var i = 1; i < allVals.length; i++) {
    var r = allVals[i];
    var home = String(cellByHeader_(r, hMap, "home", 5) || "").trim();
    var away = String(cellByHeader_(r, hMap, "away", 6) || "").trim();
    if (!home || !away) continue;

    var dg = normalizeDateGroupCell_(cellByHeader_(r, hMap, "dateGroup", 1), "");
    var thTime = normalizeTimeCell_(cellByHeader_(r, hMap, "thaiTime", 3), "");
    if (!thTime) thTime = "FT";
    var thDate = normalizeThaiDateCell_(cellByHeader_(r, hMap, "thaiDate", 2), "", dg);
    var lg = String(cellByHeader_(r, hMap, "league", 4) || "epl").trim();
    var rawId = String(cellByHeader_(r, hMap, "id", 0) || "").trim();
    var id = rawId || ("past_" + dg + "_" + normTeamKey_(home) + "_" + normTeamKey_(away)).replace(/\s+/g, "_");

    var scanLine = Number(cellByHeader_(r, hMap, "scanLine", -1)) || 9.5;
    var expLamRaw = cellByHeader_(r, hMap, "expLambda", -1);
    var expLam = (expLamRaw !== "" && isFinite(Number(expLamRaw)) && Number(expLamRaw) > 0) ? Number(expLamRaw) : 9.5;
    var fairRaw = cellByHeader_(r, hMap, "fairLine", -1);
    var fairLine = (fairRaw !== "" && isFinite(Number(fairRaw)) && Number(fairRaw) > 0) ? Number(fairRaw) : 9.5;
    var modelSide = String(cellByHeader_(r, hMap, "modelSide", -1) || "OVER").trim().toUpperCase();
    var modelProbPct = Number(cellByHeader_(r, hMap, "modelProbPct", -1)) || 50;
    var tier = String(cellByHeader_(r, hMap, "tier", -1) || "Lean").trim();

    var actVal = (hMap["actualcorners"] !== undefined) ? parseOptionalActualCorners_(r[hMap["actualcorners"]]) : null;
    var resTxt = String(cellByHeader_(r, hMap, "result", -1) || (actVal !== null ? "GRADED" : "Pending")).trim();
    var errVal = (actVal !== null) ? Number((actVal - expLam).toFixed(2)) : "";
    var updCell = cellByHeader_(r, hMap, "updatedAt", -1);
    var upd = (updCell instanceof Date && !isNaN(updCell.getTime())) ? updCell.toISOString() : String(updCell || "").trim();

    out.push({
      id: id,
      dateGroup: dg,
      thaiDate: thDate,
      thaiTime: thTime,
      league: lg,
      home: home,
      away: away,
      scanLine: Number(scanLine.toFixed(1)),
      expLambda: Number(expLam.toFixed(2)),
      fairLine: Number(fairLine.toFixed(1)),
      modelSide: modelSide,
      modelProbPct: Number(modelProbPct.toFixed(1)),
      tier: tier,
      actualCorners: actVal,
      result: resTxt,
      errorVsLambda: errVal,
      updatedAt: upd
    });
  }
  return out;
}

function writePastBacktestRows_(rows) {
  var sh = getOrCreateSheetWithHeaders_(SHEET_PAST, PAST_HEADERS);
  var nowIso = new Date().toISOString();

  var sorted = (rows || []).slice().sort(function (a, b) {
    var cmp = String(b.dateGroup || "").localeCompare(String(a.dateGroup || ""));
    if (cmp !== 0) return cmp;
    return String(b.thaiTime || "").localeCompare(String(a.thaiTime || ""));
  });

  var out = sorted.map(function (x) {
    var act = parseOptionalActualCorners_(x.actualCorners);
    var expLam = Number(x.expLambda || 9.5);
    var errStr = (act !== null) ? Number((act - expLam).toFixed(2)).toFixed(2) : "";
    return [
      String(x.id || ""),
      String(x.dateGroup || ""),
      String(x.thaiDate || ""),
      String(x.thaiTime || "FT"),
      String(x.league || "epl"),
      String(x.home || ""),
      String(x.away || ""),
      String(Number(x.scanLine || 9.5).toFixed(1)),
      String(expLam.toFixed(2)),
      String(Number(x.fairLine || 9.5).toFixed(1)),
      String(x.modelSide || "OVER"),
      String(Number(x.modelProbPct || 50).toFixed(1)),
      String(x.tier || "Lean"),
      act === null ? "" : String(act),
      String(x.result || (act === null ? "Pending" : "GRADED")),
      errStr,
      String(x.updatedAt || nowIso)
    ];
  });

  sh.clearContents();
  var totalFmt = Math.max(out.length + 1, 2);
  sh.getRange(1, 1, totalFmt, PAST_HEADERS.length).setNumberFormat("@");
  sh.getRange(1, 1, 1, PAST_HEADERS.length).setValues([PAST_HEADERS]);
  if (out.length > 0) {
    sh.getRange(2, 1, out.length, PAST_HEADERS.length).setValues(out);
  }
  styleSheetToMatchPeers_(sh, out.length, PAST_HEADERS.length, "past", out);
  return sorted;
}

function pushPastBacktestToSheet(incomingRows) {
  var existing = getPastBacktestRows_();
  var byId = {};
  var dedupToId = {};
  var nowIso = new Date().toISOString();

  existing.forEach(function (x) {
    byId[x.id] = x;
    dedupToId[buildMatchDedupKey_(x)] = x.id;
  });

  var deletedMap = loadDeletedPastMap_();
  var deletedMapChanged = false;
  var upserted = 0;
  (incomingRows || []).forEach(function (r) {
    if (!r || !r.home || !r.away) return;
    var dg = normalizeDateGroupCell_(r.dateGroup, r.kickoffISO || "");
    var tm = normalizeTimeCell_(r.thaiTime, r.kickoffISO || "") || "FT";
    var thDate = normalizeThaiDateCell_(r.thaiDate, r.kickoffISO || "", dg);
    var probe = { league: r.league, dateGroup: dg, home: r.home, away: r.away };
    var dKey = buildMatchDedupKey_(probe);
    var id = String(r.id || dedupToId[dKey] || ("past_" + dg + "_" + normTeamKey_(r.home) + "_" + normTeamKey_(r.away))).trim();

    var prev = byId[id] || (dedupToId[dKey] ? byId[dedupToId[dKey]] : null);
    if (prev && prev.id && prev.id !== id && !byId[id]) {
      id = prev.id;
    }

    var incomingAct = parseOptionalActualCorners_(r.actualCorners);
    var isExplicitCustom = String(id || "").indexOf("custom_") === 0;
    if (Boolean(r.unhide) || incomingAct !== null || isExplicitCustom) {
      if (deletedMap[id]) { delete deletedMap[id]; deletedMapChanged = true; }
      if (deletedMap["dedup:" + dKey]) { delete deletedMap["dedup:" + dKey]; deletedMapChanged = true; }
    } else if (deletedMap[id] || deletedMap["dedup:" + dKey]) {
      return;
    }

    var prevAct = prev ? parseOptionalActualCorners_(prev.actualCorners) : null;
    var prevUpd = (prev && prev.updatedAt) ? String(prev.updatedAt) : "";
    var incUpd = r.updatedAt ? String(r.updatedAt) : "";
    var clearActual = Boolean(r.clearActual);

    var finalAct = null;
    var rowUpd = prevUpd || nowIso;
    if (clearActual) {
      finalAct = null;
      rowUpd = incUpd || nowIso;
    } else if (incomingAct !== null && prevAct !== null) {
      if (prevUpd && incUpd && prevUpd > incUpd) {
        finalAct = prevAct;
        rowUpd = prevUpd;
      } else if (incomingAct !== prevAct) {
        finalAct = incomingAct;
        rowUpd = incUpd || nowIso;
      } else {
        finalAct = incomingAct;
        rowUpd = incUpd || prevUpd || nowIso;
      }
    } else if (incomingAct !== null) {
      finalAct = incomingAct;
      rowUpd = incUpd || nowIso;
    } else if (prevAct !== null) {
      finalAct = prevAct;
      rowUpd = prevUpd || nowIso;
    } else if (!prev) {
      rowUpd = incUpd || nowIso;
    }

    var expLam = Number(r.expLambda || r.savedLambda || (prev && prev.expLambda) || 9.5);
    var scanL = Number(r.scanLine || (prev && prev.scanLine) || 9.5);
    var fairL = Number(r.fairLine || (prev && prev.fairLine) || 9.5);
    var mSide = String(r.modelSide || (prev && prev.modelSide) || "OVER").toUpperCase();
    var mProb = Number(r.modelProbPct || (prev && prev.modelProbPct) || 50);
    var tier = String(r.tier || (prev && prev.tier) || "Lean").trim();
    var tierLow = tier.toLowerCase();
    var isLeanTier = (!tierLow || tierLow === "lean" || tierLow === "pass" || tierLow.indexOf("lean") === 0 || tierLow.indexOf("<58") === 0);
    var resTxt = "";
    if (finalAct === null) {
      resTxt = "Pending";
    } else if (Math.abs(finalAct - scanL) < 1e-9) {
      resTxt = "PUSH";
    } else {
      var hit = (mSide === "OVER") ? (finalAct > scanL) : (finalAct < scanL);
      resTxt = !isLeanTier ? (hit ? "HIT" : "MISS") : (hit ? "LEAN_HIT" : "LEAN_MISS");
    }

    byId[id] = {
      id: id,
      dateGroup: dg,
      thaiDate: thDate,
      thaiTime: tm,
      league: String(r.league || (prev && prev.league) || "epl").trim(),
      home: String(r.home).trim(),
      away: String(r.away).trim(),
      scanLine: scanL,
      expLambda: expLam,
      fairLine: fairL,
      modelSide: mSide,
      modelProbPct: mProb,
      tier: tier,
      actualCorners: finalAct,
      result: resTxt,
      errorVsLambda: finalAct !== null ? Number((finalAct - expLam).toFixed(2)) : "",
      updatedAt: rowUpd
    };
    dedupToId[dKey] = id;
    upserted++;
  });

  if (deletedMapChanged) saveDeletedPastMap_(deletedMap);
  var list = Object.keys(byId).map(function (k) { return byId[k]; });
  var saved = writePastBacktestRows_(list);
  return { ok: true, version: VERSION, upserted: upserted, count: saved.length, rows: saved, deletedPastIds: getDeletedPastIdsList_() };
}

function loadDeletedPastMap_() {
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(PROP_DELETED_PAST) || "{}";
    var obj = JSON.parse(raw);
    return (obj && typeof obj === "object") ? obj : {};
  } catch (e) {
    return {};
  }
}

function saveDeletedPastMap_(mapObj) {
  try {
    var cutoff = Date.now() - 30 * 24 * 3600 * 1000;
    var pairs = [];
    Object.keys(mapObj || {}).forEach(function (k) {
      var ts = Number(mapObj[k] || 0);
      if (ts >= cutoff) pairs.push({ k: k, ts: ts });
    });
    pairs.sort(function (a, b) { return b.ts - a.ts; });
    var pruned = {};
    for (var i = 0; i < Math.min(pairs.length, 400); i++) {
      pruned[pairs[i].k] = pairs[i].ts;
    }
    PropertiesService.getScriptProperties().setProperty(PROP_DELETED_PAST, JSON.stringify(pruned));
  } catch (e) {}
}

function getDeletedPastIdsList_() {
  return Object.keys(loadDeletedPastMap_());
}

function removeDeletedPastKeys_(keysList) {
  var m = loadDeletedPastMap_();
  var changed = false;
  (keysList || []).forEach(function (item) {
    var k = (typeof item === "string") ? item : (item && item.id);
    if (k && m[String(k).trim()]) {
      delete m[String(k).trim()];
      changed = true;
    }
    if (item && typeof item === "object" && item.home && item.away) {
      var dk = "dedup:" + buildMatchDedupKey_(item);
      if (m[dk]) {
        delete m[dk];
        changed = true;
      }
    }
  });
  if (changed) saveDeletedPastMap_(m);
}

function deletePastBacktestRows_(targetList) {
  var removeIdSet = {};
  var removeDedupSet = {};
  var m = loadDeletedPastMap_();
  var nowMs = Date.now();
  var mapChanged = false;

  (targetList || []).forEach(function (item) {
    if (typeof item === "string") {
      var s = String(item).trim();
      if (!s) return;
      if (s.indexOf("dedup:") === 0) {
        removeDedupSet[s.slice(6)] = true;
      } else {
        removeIdSet[s] = true;
      }
      m[s] = nowMs;
      mapChanged = true;
      return;
    }
    if (item && typeof item === "object") {
      var id = String(item.id || "").trim();
      if (id) {
        removeIdSet[id] = true;
        m[id] = nowMs;
        mapChanged = true;
      }
      if (item.home && item.away) {
        var dKey = buildMatchDedupKey_({
          league: item.league || "",
          dateGroup: normalizeDateGroupCell_(item.dateGroup, item.kickoffISO || ""),
          home: item.home,
          away: item.away
        });
        if (dKey) {
          removeDedupSet[dKey] = true;
          m["dedup:" + dKey] = nowMs;
          mapChanged = true;
        }
      }
    }
  });

  if (mapChanged) saveDeletedPastMap_(m);

  var remaining = getPastBacktestRows_().filter(function (r) {
    if (removeIdSet[r.id]) return false;
    var rDedup = buildMatchDedupKey_(r);
    if (rDedup && removeDedupSet[rDedup]) return false;
    return true;
  });
  var saved = writePastBacktestRows_(remaining);
  return { ok: true, version: VERSION, count: saved.length, rows: saved, deletedPastIds: getDeletedPastIdsList_() };
}

// ==============================================================================
// v85.37 Auto-Fill Actual Corners for Pending Past_Backtest Rows (API-Football)
// ==============================================================================
function autoFillPendingCornersFromApiFootball_(maxMatches) {
  var apiKey = getApiFootballKey_();
  if (!apiKey) {
    return { ok: false, version: VERSION, error: "API_FOOTBALL_KEY is not set in Script Properties." };
  }
  var cap = Math.min(Math.max(Number(maxMatches) || 6, 1), 10);
  var rows = getPastBacktestRows_();
  var nowMs = Date.now();
  var pending = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (parseOptionalActualCorners_(r.actualCorners) !== null) continue;
    var dg = String(r.dateGroup || "").slice(0, 10);
    if (!dg) continue;
    var dtMs = new Date(dg + "T00:00:00+07:00").getTime();
    if (isFinite(dtMs) && dtMs <= nowMs) {
      pending.push(r);
    }
  }
  if (pending.length === 0) {
    return { ok: true, version: VERSION, checked: 0, filled: 0, message: "No pending finished matches in Past_Backtest.", rows: rows };
  }

  var byDate = {};
  var dates = [];
  pending.forEach(function (r) {
    var dg = String(r.dateGroup || "").slice(0, 10);
    if (!byDate[dg]) {
      byDate[dg] = [];
      dates.push(dg);
    }
    byDate[dg].push(r);
  });
  dates.sort().reverse();
  dates = dates.slice(0, 2);

  var fixtureIdMap = {};
  var nonFinishedFids = {};
  var queriedDatesSet = {};
  for (var d = 0; d < dates.length; d++) {
    var dStr = dates[d];
    queriedDatesSet[dStr] = true;
    var url = "https://v3.football.api-sports.io/fixtures?date=" + dStr + "&timezone=" + encodeURIComponent(TIMEZONE);
    try {
      var res = UrlFetchApp.fetch(url, {
        method: "get",
        headers: { "x-apisports-key": apiKey },
        muteHttpExceptions: true
      });
      captureApiFootballQuotaFromResponse_(res);
      if (res.getResponseCode() !== 200) continue;
      var json = JSON.parse(res.getContentText() || "{}");
      var list = json.response || [];
      for (var j = 0; j < list.length; j++) {
        var it = list[j];
        var fidItem = it.fixture && it.fixture.id;
        var stShort = it.fixture && it.fixture.status ? String(it.fixture.status.short || "") : "";
        if (stShort !== "FT" && stShort !== "AET" && stShort !== "PEN") {
          if (fidItem) nonFinishedFids[String(fidItem)] = true;
          continue;
        }
        var hName = it.teams && it.teams.home ? String(it.teams.home.name || "") : "";
        var aName = it.teams && it.teams.away ? String(it.teams.away.name || "") : "";
        if (fidItem && hName && aName) {
          fixtureIdMap[dStr + "|" + normTeamKey_(hName) + "|" + normTeamKey_(aName)] = fidItem;
        }
      }
    } catch (e) {}
  }

  var todayIct = Utilities.formatDate(new Date(), TIMEZONE, "yyyy-MM-dd");
  var checked = 0;
  var filled = 0;
  var updates = [];
  var nowIso = new Date().toISOString();

  for (var p = 0; p < pending.length && checked < cap; p++) {
    var row = pending[p];
    var dgKey = String(row.dateGroup || "").slice(0, 10);
    var lookupKey = dgKey + "|" + normTeamKey_(row.home) + "|" + normTeamKey_(row.away);
    var fid = fixtureIdMap[lookupKey];
    if (!fid && String(row.id || "").indexOf("apifb_") === 0) {
      var candFid = String(row.id).replace("apifb_", "");
      if (!nonFinishedFids[candFid] && !queriedDatesSet[dgKey] && dgKey < todayIct) {
        fid = candFid;
      }
    }
    if (!fid || nonFinishedFids[String(fid)]) continue;
    checked++;

    try {
      var statUrl = "https://v3.football.api-sports.io/fixtures/statistics?fixture=" + encodeURIComponent(fid);
      var sRes = UrlFetchApp.fetch(statUrl, {
        method: "get",
        headers: { "x-apisports-key": apiKey },
        muteHttpExceptions: true
      });
      captureApiFootballQuotaFromResponse_(sRes);
      if (sRes.getResponseCode() !== 200) continue;
      var sJson = JSON.parse(sRes.getContentText() || "{}");
      var teamStats = sJson.response || [];
      if (teamStats.length < 2) continue;

      var totalCorners = 0;
      var foundSlots = 0;
      var explicitNumericCount = 0;
      for (var t = 0; t < teamStats.length; t++) {
        var statsArr = teamStats[t].statistics || [];
        for (var k = 0; k < statsArr.length; k++) {
          if (String(statsArr[k].type || "").toLowerCase() === "corner kicks") {
            var rawVal = statsArr[k].value;
            if (rawVal !== null && rawVal !== undefined && String(rawVal).trim() !== "") {
              var numVal = Number(rawVal);
              if (isFinite(numVal) && numVal >= 0) {
                totalCorners += numVal;
                foundSlots++;
                explicitNumericCount++;
              }
            } else {
              foundSlots++;
            }
            break;
          }
        }
      }
      if (foundSlots >= 2 && explicitNumericCount >= 1) {
        updates.push({
          id: row.id,
          dateGroup: row.dateGroup,
          thaiDate: row.thaiDate,
          thaiTime: row.thaiTime,
          league: row.league,
          home: row.home,
          away: row.away,
          scanLine: row.scanLine,
          expLambda: row.expLambda,
          fairLine: row.fairLine,
          modelSide: row.modelSide,
          modelProbPct: row.modelProbPct,
          tier: row.tier,
          actualCorners: Math.round(totalCorners),
          updatedAt: nowIso
        });
        filled++;
      }
    } catch (e) {}
  }

  var finalRows = rows;
  if (updates.length > 0) {
    var pushRes = pushPastBacktestToSheet(updates);
    if (pushRes && pushRes.rows) finalRows = pushRes.rows;
  }
  return {
    ok: true,
    version: VERSION,
    checked: checked,
    filled: filled,
    rows: finalRows
  };
}
