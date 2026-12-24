# Corner Analytics v85.21

- **Delta Sync:** Computes row fingerprints and sends only changed `Past_Backtest` and `MatchLog` rows after the initial baseline (`delta: true`), reducing Apps Script payload size and execution time.
- **Estimated (*) Badge Support:** Added `.est-warn-badge` styling for estimated team/league fixtures.
- **MatchLog Formula & Note Guard:** Preserves existing formulas and cell notes during `MatchLog` styling/writes.
- **Detailed Reset Confirmation & Smart Paste Shortcuts:** Shows exact row counts before resetting `Fixtures_Schedule` and adds `Copy Template` / `Paste Clipboard` buttons in Settings.
