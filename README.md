# Corner Analytics v85.32

- **Fixed Critical `data.js` Syntax Bug (Missing Teams Root Cause):** Repaired corrupted league headers across 12 leagues (`uel`, `eredivisie`, `championship`, `eliteserien`, `allsvenskan`, `superliga`, `swiss`, `superlig`, `proleague`, `ligaportugal`, `saudi`, `brazil_serie_a`) that prevented `window.CornerData` from loading in `v85.30`–`v85.31`. All 29 leagues, 365 teams, and 80 bundled fixtures are verified via strict JSON parsing.
- **Dead Code Cleanup:** Removed unused `formatLastUpdatedIct()` and dead `#fixtureSearch` references from `app.js`.
- **Preserves All Features:** Keeps `Lean OVER / Lean UNDER` badges, `Hide Lean` filter, Backtest `×` hide/delete + `↺ Restore Hidden`, `LockService`, and Signal 70 `Focus` stepper.
