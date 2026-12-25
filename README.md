# Corner Analytics v85.36

- **Fixed Startup Module Scope Bug (`config.js` & `app.js`):** Exported `TEAM_ALIASES`, `API_LEAGUE_MAP`, and `mapApiLeagueId()` from `window.CornerConfig` so team lookup and match deduplication run cleanly across all modules without `ReferenceError`.
- **Fixed Equity Curve, Max Drawdown & Streak Chronology (`ledger.js`):** Ordered settled bets oldest-to-newest using base-36 timestamps from `logId` and `date` (with reversed array index fallback).
- **07:00 ICT Quota Rollover & Safe Auto-Fill (`sync.js`, `app.js`, `Matchlog&Past.gs`):** Automatically rolls over displayed API-Football quota after `00:00 UTC` (`07:00 ICT`), blocks `Auto-Fill Corners` from querying live/unfinished fixtures or saving `null` corner stats as `0`, and pushes newly finished local rows before auto-filling.
