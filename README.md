# Corner Analytics v85.22

- Focused on A-League (`188: "aleague"` in `API_FOOTBALL_LEAGUES`) with no Egyptian Premier League or Turkish Cup added.
- Fixed `fetchApiFootballFixtures_` in `Matchlog&Past.gs` to respect a 2-day Free Plan lookahead window (instead of hardcoding 1 day).
- Fixed `handleActionRequest_` `smartSync` to forward `deletedPastIds` and `deletedLogIds` to `smartSyncFixtures`.
- Preserves v85.21 Delta Sync, tombstone guard, split `Sheet:` / `API:` timestamps, `apiHealthBadge`, and `MatchLog` formula/note protection.
