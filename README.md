# Corner Analytics v85.37

- **Fixed Smart Sync Error (`sync.js` & `app.js`):** Restored `logHashes` and `pastHashes` schema in `loadDeltaSyncMeta()` (fixing the `Object.keys(deltaMeta.logHashes)` crash when clicking Smart Sync), deferred delta hash commits until after a confirmed `data.ok` response, and fixed an undeclared `msg` reference in `syncFromApiWebApp`'s `catch` block.
- **Restored Smart Sync Button & Toast Styling (`sync.js`):** Preserved inner icon/label spans of `#smartSyncBtn`, restored `toast-*` classes matching `styles.css`, restored `#fixturesSyncHint` status updates, and allowed Google Workspace Web App `/exec` URLs.
- **06:00 ICT Auto Trigger & Lock Guard (`Matchlog&Past.gs`):** `setupDailyMorningTrigger()` schedules `dailyMorningRoutine()` daily at `06:00–06:59 ICT` (syncing fixtures + auto-filling up to 6 finished matches before the `07:00 ICT` API-Football quota reset), with clean 20s lock contention handling.
