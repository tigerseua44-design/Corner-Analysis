# Corner Analytics — Over/Under Corner Probability Model

A minimal, browser-based football corner analytics application (no Python or Node.js required).

## Quick Start
1. Open the `corner-analyzer` folder.
2. Double-click `index.html` to open it in any web browser.

## Key Features
1. **European Leagues & UEFA Competitions (`data.js`)**
   - Covers Premier League, Bundesliga, 2. Bundesliga, La Liga, Spain Segunda, Serie A, Ligue 1, Champions League (UCL), Europa League (UEL), and Conference League (UECL) for the 2026–27 season.
   - Includes official Dec 20–28, 2026 league fixtures (Premier League, Championship, Serie A, Bundesliga, 2. Bundesliga, La Liga, Spain Segunda, Eredivisie, A-League Men) and UCL/UEL Matchday 7 (Jan 20–22, 2027), plus automatic cleanup of finished matches.
   - Evaluates every match against the **9.5 breaking point** with clickable **League, Date, Time, Signal, and Sort (↑/↓)** slicers.
2. **Expected Corner Estimation & Distributions (`model.js`)**
   - Supports **Balanced 50/50**, **Multiplicative (League-Adjusted)**, and **Simple Average** formulas with ±20% tactical/lineup adjustments.
   - Choose between **Negative Binomial** (handles corner overdispersion) and **Poisson** distributions.
3. **Full Market Coverage**
   - Full Time (FT O/U), First Half (1H O/U), Second Half (2H O/U), Live (In-Play with automatic Score/FAV Game State adjustment), Team Corners, and Corner Handicap tables.
4. **Bet Value Check (+EV & Safe Kelly Sizing)**
   - Converts Decimal, HK, and Malay odds to compare against model fair odds and compute Expected Return and suggested bet size (capped at 5% of budget).
5. **Match Log & Backtest Tracker**
   - Track predictions and settled results locally in browser LocalStorage with CSV export/import.
6. **Mobile-First UX/UI (`v28`)**
   - Touch-friendly **Card Views** for Fixtures and Match Logs on phones (eliminating horizontal table scrolling).
   - 1-tap **Quick Filter Strip** (`Today`, `Live`, `Incoming`, `70%+`, `Top >=58%`, `Hide Pass`), auto-collapsed advanced filters, `-` / `+` **Stepper buttons** for Live In-Play & EV inputs, and a **Sticky Bottom Navigation Bar**.
