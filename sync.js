/**
 * Corner Analytics — Google Sheets & API-Football Sync Module (v85.36)
 */
(function (global) {
  "use strict";

  const C = global.CornerConfig;
  const K = C.STORAGE_KEYS;
  let syncToastTimer = null;
  let versionMismatchDismissed = false;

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
    if (syncToastTimer) {
      clearTimeout(syncToastTimer);
      syncToastTimer = null;
    }
    toast.className = `api-sync-toast is-visible is-${tone || "info"}`;
    const icon = tone === "loading" ? '<span class="sync-spinner"></span>' : tone === "ok" ? "✓ " : tone === "error" ? "⚠ " : "";
    toast.innerHTML = `${icon}<span>${C.escapeHtml(msg)}</span>`;
    if (autoHideMs > 0) {
      syncToastTimer = setTimeout(() => {
        toast.classList.remove("is-visible");
      }, autoHideMs);
    }
  }

  function setApiStatusUi(msg, tone = "") {
    const statusEl = document.getElementById("settingsApiStatus");
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.classList.remove("is-ok", "is-err", "is-loading");
    if (tone === "ok") statusEl.classList.add("is-ok");
    else if (tone === "error") statusEl.classList.add("is-err");
    else if (tone === "loading") statusEl.classList.add("is-loading");
  }

  function setSmartSyncButtonState(state, labelText) {
    const btn = document.getElementById("smartSyncBtn");
    if (!btn) return;
    btn.classList.remove("is-syncing", "is-ok", "is-err");
    if (state === "loading") {
      btn.disabled = true;
      btn.classList.add("is-syncing");
      btn.innerHTML = `<span class="sync-spinner"></span> ${C.escapeHtml(labelText || "Syncing...")}`;
    } else {
      btn.disabled = false;
      if (state === "ok") btn.classList.add("is-ok");
      else if (state === "error") btn.classList.add("is-err");
      btn.textContent = labelText || "↻ Smart Sync";
      if (state === "ok" || state === "error") {
        setTimeout(() => {
          btn.classList.remove("is-ok", "is-err");
          if (!btn.disabled) btn.textContent = "↻ Smart Sync";
        }, 2600);
      }
    }
  }

  function getSavedApiUrl() {
    const inputEl = document.getElementById("settingsApiUrl");
    let saved = "";
    try {
      saved = (localStorage.getItem(K.API_URL_KEY) || "").trim();
    } catch {}
    const fromInput = inputEl ? (inputEl.value || "").trim() : "";
    const url = fromInput || saved;
    if (url && inputEl && !fromInput) inputEl.value = url;
    return url;
  }

  function validateWebAppUrl(url) {
    const u = String(url || "").trim();
    if (!u) return "Please enter your Google Apps Script Web App URL (ending in /exec).";
    if (/docs\.google\.com\/spreadsheets/i.test(u)) {
      return "That looks like a Google Sheets URL. Please paste the deployed Apps Script Web App URL (https://script.google.com/macros/s/.../exec).";
    }
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec/i.test(u)) {
      return "Invalid Web App URL. It must start with https://script.google.com/macros/s/ and end with /exec.";
    }
    return "";
  }

  function saveApiQuota(quota) {
    if (!quota || typeof quota !== "object") return null;
    const rem = Number(quota.remaining);
    const lim = Number(quota.limit || 100);
    if (!Number.isFinite(rem)) return null;
    const clean = {
      remaining: Math.max(0, Math.round(rem)),
      limit: Number.isFinite(lim) && lim > 0 ? Math.round(lim) : 100,
      updatedAtMs: Number(quota.updatedAtMs || Date.now()),
    };
    try {
      localStorage.setItem(K.API_QUOTA_KEY, JSON.stringify(clean));
    } catch {}
    return clean;
  }

  function loadApiQuota() {
    try {
      const raw = JSON.parse(localStorage.getItem(K.API_QUOTA_KEY) || "null");
      if (raw && Number.isFinite(Number(raw.remaining))) {
        const lim = Number(raw.limit) > 0 ? Math.round(Number(raw.limit)) : 100;
        const updMs = Number(raw.updatedAtMs || 0);
        const savedUtcDay = updMs > 0 ? new Date(updMs).toISOString().slice(0, 10) : "";
        const todayUtcDay = new Date().toISOString().slice(0, 10);
        if (savedUtcDay && savedUtcDay < todayUtcDay) {
          return { remaining: lim, limit: lim, updatedAtMs: Date.now(), rolledOver: true };
        }
        return raw;
      }
    } catch {}
    return null;
  }

  function setApiHealthBadge(state, label, titleText, quotaObj = null) {
    const el = document.getElementById("apiHealthBadge");
    const savedQuota = quotaObj ? saveApiQuota(quotaObj) : loadApiQuota();
    let finalState = state || "idle";
    let finalLabel = label || "API: Idle";
    let finalTitle = titleText || "";

    if (savedQuota && finalState !== "err") {
      const rem = savedQuota.remaining;
      const lim = savedQuota.limit || 100;
      const qTime = C.formatShortIctTime(savedQuota.updatedAtMs);
      finalLabel = `API: ${rem}/${lim} left`;
      if (rem <= 5) finalState = "err";
      else if (rem <= 15) finalState = "warn";
      else if (finalState === "idle") finalState = "ok";
      const quotaNote = `API-Football Quota: ${rem}/${lim} remaining (checked ${qTime}, resets 07:00 ICT)`;
      finalTitle = finalTitle ? `${finalTitle} · ${quotaNote}` : quotaNote;
    }

    if (el) {
      el.className = `api-health-badge is-${finalState}`;
      el.textContent = finalLabel;
      if (finalTitle) el.title = finalTitle;
    }
    try {
      localStorage.setItem(
        K.API_HEALTH_KEY,
        JSON.stringify({ state: finalState, label: finalLabel, title: finalTitle })
      );
    } catch {}
  }

  function updateLastSyncBadge(sheetMs, apiMs = null) {
    const sNum = Number(sheetMs || Date.now());
    let aNum = 0;
    try {
      if (Number.isFinite(sNum) && sNum > 0) {
        localStorage.setItem(K.LAST_SYNC_MS_KEY, String(sNum));
      }
      if (apiMs !== null && apiMs !== undefined) {
        const parsedApi = Number(apiMs || 0);
        if (Number.isFinite(parsedApi) && parsedApi > 0) {
          localStorage.setItem(K.LAST_API_SYNC_MS_KEY, String(parsedApi));
          aNum = parsedApi;
        } else {
          aNum = Number(localStorage.getItem(K.LAST_API_SYNC_MS_KEY) || 0);
        }
      } else {
        aNum = Number(localStorage.getItem(K.LAST_API_SYNC_MS_KEY) || 0);
      }
    } catch {}

    const badge = document.getElementById("lastSyncTimeBadge");
    const sheetEl = document.getElementById("sheetSyncTimeText");
    const apiEl = document.getElementById("apiSyncTimeText");
    const sTxt = C.formatShortIctTime(sNum);
    const aTxt = C.formatShortIctTime(aNum);

    if (sheetEl) sheetEl.textContent = `Sheet: ${sTxt}`;
    if (apiEl) apiEl.textContent = `API: ${aTxt}`;
    if (badge) {
      badge.title = `Sheet Sync (MatchLog / Backtest): ${sTxt} · Live API Fetch: ${aTxt}`;
    }
  }

  function checkBackendVersionHandshake(remoteVersion, els) {
    const rv = String(remoteVersion || "").trim();
    if (!rv || !els || !els.versionMismatchBanner || !els.versionMismatchText) return;
    if (rv === C.APP_VERSION) {
      els.versionMismatchBanner.style.display = "none";
      return;
    }
    if (versionMismatchDismissed) return;
    els.versionMismatchText.innerHTML = `<strong>Apps Script Version Mismatch:</strong> Web App is <code>${C.escapeHtml(C.APP_VERSION)}</code>, but Google Sheets Web App is still <code>${C.escapeHtml(rv)}</code>. Please update <code>Matchlog&amp;Past.gs</code> and Deploy New Version.`;
    els.versionMismatchBanner.style.display = "flex";
  }

  function dismissVersionMismatch(els) {
    versionMismatchDismissed = true;
    if (els && els.versionMismatchBanner) els.versionMismatchBanner.style.display = "none";
  }

  function loadDeltaSyncMeta() {
    try {
      const raw = JSON.parse(localStorage.getItem(K.DELTA_SYNC_META_KEY) || "{}");
      return {
        logs: (raw && typeof raw.logs === "object" && raw.logs) || {},
        past: (raw && typeof raw.past === "object" && raw.past) || {},
      };
    } catch {
      return { logs: {}, past: {} };
    }
  }

  function computeRowFingerprint(row, keys) {
    return keys.map((k) => String(row && row[k] !== undefined && row[k] !== null ? row[k] : "")).join("|");
  }

  function getChangedDeltaRows(rows, idKey, fpKeys, hashMap) {
    const changed = [];
    const nextHashes = {};
    (rows || []).forEach((r) => {
      const id = String(r && r[idKey] || "").trim();
      if (!id) return;
      const fp = computeRowFingerprint(r, fpKeys);
      nextHashes[id] = fp;
      if (hashMap[id] !== fp) changed.push(r);
    });
    return { changed, nextHashes };
  }

  function commitDeltaSyncMeta(nextLogHashes, nextPastHashes) {
    try {
      const meta = loadDeltaSyncMeta();
      if (nextLogHashes) meta.logs = Object.assign({}, meta.logs, nextLogHashes);
      if (nextPastHashes) meta.past = Object.assign({}, meta.past, nextPastHashes);
      localStorage.setItem(K.DELTA_SYNC_META_KEY, JSON.stringify(meta));
    } catch {}
  }

  function loadTombstoneMap(key) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "{}");
      return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    } catch {
      return {};
    }
  }

  function saveTombstoneMap(key, mapObj) {
    try {
      const entries = Object.entries(mapObj || {}).sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0)).slice(0, 600);
      localStorage.setItem(key, JSON.stringify(Object.fromEntries(entries)));
    } catch {}
  }

  global.CornerSync = {
    showSyncToast,
    setApiStatusUi,
    setSmartSyncButtonState,
    getSavedApiUrl,
    validateWebAppUrl,
    saveApiQuota,
    loadApiQuota,
    setApiHealthBadge,
    updateLastSyncBadge,
    checkBackendVersionHandshake,
    dismissVersionMismatch,
    loadDeltaSyncMeta,
    computeRowFingerprint,
    getChangedDeltaRows,
    commitDeltaSyncMeta,
    loadTombstoneMap,
    saveTombstoneMap,
  };
})(window);
