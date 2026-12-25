# Corner Analytics v85.34

- **06:00 ICT Daily Routine (`Matchlog&Past.gs`):** Updated `setupDailyMorningTrigger()` to schedule `dailyMorningRoutine()` daily at `06:00–06:59 ICT` (just before API-Football's `07:00 ICT` quota reset). It runs `syncAllApiFixtures()` followed by `autoFillPendingCornersFromApiFootball_(6)` (skipping any manually filled matches and preserving manual control for edge-case fills).
- **Preserves All v85.33 Features:** Keeps `⚡ Auto-Fill Corners`, Bet Ledger SVG Equity Curve + Max Drawdown / Streak pills, Apps Script Version Handshake, and verified 29-league / 365-team `data.js`.
