/**
 * Corner Analytics — Google Sheets & API-Football Sync Module (v85.37)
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
    const safeTone = tone || "info";
    toast.className = `api-sync-toast is-visible toast-${safeTone} is-${safeTone}`;
    toast.textContent = msg;
    if (autoHideMs > 0) {
      syncToastTimer = setTimeout(() => {
        toast.classList.remove("is-visible");
      }, autoHideMs);
    }
  }

  function setApiStatusUi(msg, tone = "") {
    const el1 = document.getElementById("settingsApiStatus");
    const el2 = document.getElementById("fixturesSyncHint");
    if (el1) {
      el1.textContent = msg;
      el1.classList.remove("is-ok", "is-err", "is-loading");
      if (tone === "ok") el1.classList.add("is-ok");
      else if (tone === "error") el1.classList.add("is-err");
      else if (tone === "loading") el1.classList.add("is-loading");
    }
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
    } else {
      btn.textContent = labelText || "↻ Smart Sync";
    }
    if (state === "ok" || state === "error") {
      setTimeout(() => {
        if (!btn.disabled) {
          btn.classList.remove("is-sync-ok", "is-sync-err");
          if (iconSpan) iconSpan.innerHTML = "&#8635;";
          if (labelSpan) labelSpan.textContent = "Smart Sync";
          else btn.textContent = "↻ Smart Sync";
        }
      }, 2600);
    }
  }

  function getSavedApiUrl() {
    const inputEl = document.getElementById("settingsApiUrl");
    let saved = "";
    try {
      saved = (localStorage.getItem(K.API_URL_KEY) || "").trim();
    } catch {}
    const typed = inputEl ? inputEl.value.trim() : "";
    if (typed && typed !== saved) {
      try {
        localStorage.setItem(K.API_URL_KEY, typed);
      } catch {}
      return typed;
    }
    if (saved && inputEl && !typed) inputEl.value = saved;
    return saved;
  }

  function validateWebAppUrl(url) {
    const u = String(url || "").trim();
    if (!u) {
      return "Apps Script Web App URL (/exec) is not configured in Settings.";
    }
    if (u.includes("docs.google.com/spreadsheets")) {
      return "The URL is a Google Sheets link — please use the Web App URL ending in /exec from Apps Script Deploy.";
    }
    if (u.endsWith("/dev") || u.includes("/dev?")) {
      return "/dev URLs cannot be called cross-origin — please use the /exec URL from Manage deployments.";
    }
    if (!/^https:\/\/script\.google\.com\/(?:a\/[^/]+\/)?macros\/s\/[^/]+\/exec(?:\?.*)?$/i.test(u)) {
      return "Invalid Web App URL. It must start with https://script.google.com/.../macros/s/ and end with /exec.";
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
      const obj = JSON.parse(localStorage.getItem(K.DELTA_SYNC_META_KEY) || "{}");
      const lh = (obj && typeof obj.logHashes === "object" && obj.logHashes)
        || (obj && typeof obj.logs === "object" && obj.logs)
        || {};
      const ph = (obj && typeof obj.pastHashes === "object" && obj.pastHashes)
        || (obj && typeof obj.past === "object" && obj.past)
        || {};
      return {
        lastLogsSyncMs: Number((obj && obj.lastLogsSyncMs) || 0),
        lastPastSyncMs: Number((obj && obj.lastPastSyncMs) || 0),
        logHashes: lh,
        pastHashes: ph,
      };
    } catch {
      return { lastLogsSyncMs: 0, lastPastSyncMs: 0, logHashes: {}, pastHashes: {} };
    }
  }

  function computeRowFingerprint(row, keys) {
    return keys.map((k) => String(row && row[k] !== undefined && row[k] !== null ? row[k] : "")).join("|");
  }

  function getChangedDeltaRows(rows, idKey, fpKeys, hashMap) {
    const baseMap = (hashMap && typeof hashMap === "object") ? hashMap : {};
    const out = [];
    const nextHashes = {};
    (rows || []).forEach((r, idx) => {
      if (!r) return;
      const rid = String(r[idKey] || idx).trim();
      if (!rid) return;
      const fp = computeRowFingerprint(r, fpKeys);
      nextHashes[rid] = fp;
      if (baseMap[rid] !== fp) {
        out.push(r);
      }
    });
    return { changed: out, nextHashes };
  }

  function commitDeltaSyncMeta(nextLogHashes, nextPastHashes) {
    try {
      const prev = loadDeltaSyncMeta();
      localStorage.setItem(
        K.DELTA_SYNC_META_KEY,
        JSON.stringify({
          lastLogsSyncMs: Date.now(),
          lastPastSyncMs: Date.now(),
          logHashes: nextLogHashes || prev.logHashes || {},
          pastHashes: nextPastHashes || prev.pastHashes || {},
        })
      );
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
      const cutoff = Date.now() - 30 * 24 * 3600 * 1000;
      const entries = Object.entries(mapObj || {})
        .filter(([, ts]) => Number(ts || 0) >= cutoff)
        .sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0))
        .slice(0, 600);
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
