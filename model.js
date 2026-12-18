/**
 * CornerEdge Statistical Engine
 * Pure functions for expected corner estimation, Poisson / Negative Binomial
 * distributions, joint corner handicap probabilities, odds conversion, and EV/Kelly sizing.
 */
(function (global) {
  "use strict";

  const MAX_K = 40;

  /**
   * Estimate expected corners (lambda) for home and away teams.
   * @param {Object} params
   * @returns {{ homeLambda: number, awayLambda: number, totalLambda: number }}
   */
  function estimateExpectedCorners(params) {
    const lgHome = Math.max(0.5, Number(params.lgHomeAvg) || 5.5);
    const lgAway = Math.max(0.5, Number(params.lgAwayAvg) || 4.5);
    const hFor = Math.max(0, Number(params.homeFor) || 0);
    const hAgn = Math.max(0, Number(params.homeAgainst) || 0);
    const aFor = Math.max(0, Number(params.awayFor) || 0);
    const aAgn = Math.max(0, Number(params.awayAgainst) || 0);

    const hMult = (hFor * aAgn) / lgHome;
    const aMult = (aFor * hAgn) / lgAway;

    const hSimple = (hFor + aAgn) / 2;
    const aSimple = (aFor + hAgn) / 2;

    let baseHome;
    let baseAway;
    if (params.blendMode === "multiplicative") {
      baseHome = hMult;
      baseAway = aMult;
    } else if (params.blendMode === "simple") {
      baseHome = hSimple;
      baseAway = aSimple;
    } else {
      // Balanced 50/50 blend reduces extreme outliers on mismatch fixtures
      baseHome = 0.5 * hMult + 0.5 * hSimple;
      baseAway = 0.5 * aMult + 0.5 * aSimple;
    }

    const homeModFactor = 1 + (Number(params.homeMod) || 0) / 100;
    const awayModFactor = 1 + (Number(params.awayMod) || 0) / 100;

    const homeLambda = Math.max(0.05, baseHome * homeModFactor);
    const awayLambda = Math.max(0.05, baseAway * awayModFactor);

    return {
      homeLambda,
      awayLambda,
      totalLambda: homeLambda + awayLambda,
    };
  }

  /**
   * Generate Poisson PMF array [P(0), P(1), ..., P(maxK)].
   */
  function poissonPMF(lambda, maxK = MAX_K) {
    const lam = Math.max(0.0001, lambda);
    const pmf = new Array(maxK + 1).fill(0);
    pmf[0] = Math.exp(-lam);
    for (let k = 1; k <= maxK; k++) {
      pmf[k] = (pmf[k - 1] * lam) / k;
    }
    return pmf;
  }

  /**
   * Generate Negative Binomial PMF parameterized by mean (mu) and variance/mean ratio.
   * When varMultiplier <= 1.0, smoothly falls back to Poisson.
   */
  function negBinPMF(mu, varMultiplier = 1.2, maxK = MAX_K) {
    const mean = Math.max(0.0001, mu);
    if (varMultiplier <= 1.001) {
      return poissonPMF(mean, maxK);
    }

    // Variance = mean * varMultiplier = mean + mean^2 / r  =>  r = mean / (varMultiplier - 1)
    const r = mean / (varMultiplier - 1);
    const p = r / (r + mean);
    const q = 1 - p;

    const pmf = new Array(maxK + 1).fill(0);
    pmf[0] = Math.pow(p, r);
    for (let k = 1; k <= maxK; k++) {
      pmf[k] = pmf[k - 1] * ((k - 1 + r) / k) * q;
    }
    return pmf;
  }

  /**
   * Return PMF array for selected distribution mode.
   */
  function getPMF(mean, distMode, varMultiplier, maxK = MAX_K) {
    if (distMode === "negbin") {
      return negBinPMF(mean, varMultiplier, maxK);
    }
    return poissonPMF(mean, maxK);
  }

  /**
   * Convolve two independent PMFs to get the PMF of X + Y.
   */
  function convolvePMF(pmfA, pmfB, maxK = MAX_K) {
    const combined = new Array(maxK + 1).fill(0);
    for (let a = 0; a < pmfA.length; a++) {
      for (let b = 0; b < pmfB.length; b++) {
        const s = a + b;
        if (s <= maxK) {
          combined[s] += pmfA[a] * pmfB[b];
        }
      }
    }
    const total = combined.reduce((acc, v) => acc + v, 0);
    if (total > 0 && Math.abs(total - 1) > 1e-9) {
      for (let i = 0; i < combined.length; i++) {
        combined[i] /= total;
      }
    }
    return combined;
  }

  /**
   * Calculate Over / Push / Under probabilities for a given PMF and line.
   * Supports half lines (e.g. 9.5) and whole lines (e.g. 9.0 or 10.0).
   */
  function lineProbabilities(pmf, line) {
    let pUnder = 0;
    let pPush = 0;
    let pOver = 0;
    const isWhole = Math.abs(line - Math.round(line)) < 1e-9;
    const target = Math.round(line);

    for (let k = 0; k < pmf.length; k++) {
      if (isWhole) {
        if (k < target) pUnder += pmf[k];
        else if (k === target) pPush += pmf[k];
        else pOver += pmf[k];
      } else {
        if (k < line) pUnder += pmf[k];
        else pOver += pmf[k];
      }
    }

    // Clamp floating residual beyond MAX_K into Over
    const total = pUnder + pPush + pOver;
    if (total < 1) {
      pOver += 1 - total;
    }
    return { pOver, pPush, pUnder };
  }

  /**
   * Calculate Corner Handicap probabilities P(Home - Away + hdp > 0).
   * Example: hdp = -3.5 means Home -3.5 (Home wins if Home - Away > 3.5).
   */
  function handicapProbabilities(homePMF, awayPMF, hdp) {
    let pHomeCover = 0;
    let pPush = 0;
    let pAwayCover = 0;

    for (let h = 0; h < homePMF.length; h++) {
      for (let a = 0; a < awayPMF.length; a++) {
        const prob = homePMF[h] * awayPMF[a];
        const diff = h - a + hdp;
        if (diff > 1e-9) pHomeCover += prob;
        else if (Math.abs(diff) <= 1e-9) pPush += prob;
        else pAwayCover += prob;
      }
    }
    const total = pHomeCover + pPush + pAwayCover;
    if (total > 0 && Math.abs(total - 1) > 1e-9) {
      pHomeCover /= total;
      pPush /= total;
      pAwayCover /= total;
    }
    return { pHomeCover, pPush, pAwayCover };
  }

  /**
   * Compute interquartile range (25th to 75th percentile) from PMF.
   */
  function centralRange(pmf) {
    let cum = 0;
    let q25 = 0;
    let q75 = 0;
    let found25 = false;
    for (let k = 0; k < pmf.length; k++) {
      cum += pmf[k];
      if (!found25 && cum >= 0.25) {
        q25 = k;
        found25 = true;
      }
      if (cum >= 0.75) {
        q75 = k;
        break;
      }
    }
    return { q25, q75 };
  }

  /**
   * Convert Decimal, HK, or Malay odds to Decimal odds.
   * Returns null if invalid.
   */
  function toDecimalOdds(rawOdds, format) {
    const val = Number(rawOdds);
    if (!Number.isFinite(val)) return null;

    if (format === "decimal") {
      return val > 1.0 ? val : null;
    }
    if (format === "hk") {
      return val > 0 ? 1 + val : null;
    }
    if (format === "malay") {
      if (val === 0 || val > 1 || val < -1) return null;
      return val > 0 ? 1 + val : 1 + 1 / Math.abs(val);
    }
    return null;
  }

  /**
   * Calculate Implied Probability, EV%, Edge%, and Quarter-Kelly Stake.
   * Handles push probability cleanly for whole lines:
   * EV = pWin * (d - 1) - pLose
   */
  function evaluateBet(pWin, pPush, decimalOdds, bankroll) {
    if (!decimalOdds || decimalOdds <= 1) {
      return null;
    }
    const pLose = Math.max(0, 1 - pWin - pPush);
    const b = decimalOdds - 1;

    // Effective win probability conditional on non-push for implied comparison
    const impliedProb = 1 / decimalOdds;
    const effectiveModelProb = pWin + pLose > 0 ? pWin / (pWin + pLose) : pWin;

    const ev = pWin * b - pLose; // Expected profit per 1 unit staked
    const evPercent = ev * 100;
    const edgePercent = (effectiveModelProb - impliedProb) * 100;

    // Full Kelly for binary outcome with push: f* = (pWin * b - pLose) / b (when > 0)
    const fullKelly = ev > 0 ? ev / b : 0;
    const quarterKelly = Math.min(0.05, fullKelly * 0.25); // Safe cap at 5% bankroll
    const stake = Math.max(0, (Number(bankroll) || 0) * quarterKelly);

    return {
      decimalOdds,
      impliedProb,
      effectiveModelProb,
      evPercent,
      edgePercent,
      fullKellyPercent: fullKelly * 100,
      quarterKellyPercent: quarterKelly * 100,
      recommendedStake: stake,
    };
  }

  global.CornerModel = {
    estimateExpectedCorners,
    getPMF,
    convolvePMF,
    lineProbabilities,
    handicapProbabilities,
    centralRange,
    toDecimalOdds,
    evaluateBet,
  };
})(window);
