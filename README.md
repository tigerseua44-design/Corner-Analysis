# Corner Analytics — Over/Under Corner Probability Model

A minimal, browser-based football corner analytics application (no Python or Node.js required).

## Quick Start
1. Open the `corner-analyzer` folder.
2. Double-click `index.html` to open it in any web browser.

## Key Features
1. **European Leagues & UEFA Competitions (`data.js`)**
   - Covers Premier League, Bundesliga, 2. Bundesliga, La Liga, Spain Segunda, Serie A, Ligue 1, Champions League (UCL), Europa League (UEL), and Conference League (UECL) for the 2026–27 season.
   - Includes Dec 18–22, 2026 league fixtures, UCL/UEL Matchday 7 (Jan 20–22, 2027), and UECL Matchday 6 pairings.
   - Evaluates every match against the **9.5 breaking point** with clickable **League, Date, Time, Signal, and Sort (↑/↓)** slicers.
2. **Expected Corner Estimation & Distributions (`model.js`)**
   - Supports **Balanced 50/50**, **Multiplicative (League-Adjusted)**, and **Simple Average** formulas with ±20% tactical/lineup adjustments.
   - Choose between **Negative Binomial** (handles corner overdispersion) and **Poisson** distributions.
3. **Full Market Coverage**
   - Full Time (FT O/U), First Half (1H O/U), Team Corners, and Corner Handicap tables.
4. **Bet Value Check (+EV & Safe Kelly Sizing)**
   - Converts Decimal, HK, and Malay odds to compare against model fair odds and compute Expected Return and suggested bet size (capped at 5% of budget).
5. **Match Log & Backtest Tracker**
   - Track predictions and settled results locally in browser LocalStorage with CSV export/import.
