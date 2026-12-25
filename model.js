/**
 * Corner Analytics Statistical Engine (v85.34)
 * Pure functions for expected corner estimation (with venue + recent form blending),
 * Poisson / Negative Binomial distributions, Fair Half-Line solver,
 * injury-time & Bayesian-tempo In-Play estimation, odds conversion, and EV evaluation.
 */
(function (global) {
  "use strict";

  const MAX_K = 40;

  function blendStat(baseVal, recentVal, weight) {
    const base = Math.max(0, Number(baseVal) || 0);
    if (recentVal === null || recentVal === undefined || recentVal === "") return base;
    const rec = Number(recentVal);
    const w = Math.min(0.8, Math.max(0, Number(weight) || 0));
    if (w > 0 && Number.isFinite(rec) && rec >= 0) {
      return (1 - w) * base + w * rec;
    }
    return base;
  }

  function estimateExpectedCorners(params) {
    const lgHome = Math.max(0.5, Number(params.lgHomeAvg) || 5.5);
    const lgAway = Math.max(0.5, Number(params.lgAwayAvg) || 4.5);
    const rw = Math.min(0.8, Math.max(0, Number(params.recentWeight) || 0));

    const hFor = blendStat(params.homeFor, params.homeRecentFor, rw);
    const hAgn = blendStat(params.homeAgainst, params.homeRecentAgainst, rw);
    const aFor = blendStat(params.awayFor, params.awayRecentFor, rw);
    const aAgn = blendStat(params.awayAgainst, params.awayRecentAgainst, rw);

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

  function poissonPMF(lambda, maxK = MAX_K) {
    const lam = Math.max(0.0001, lambda);
    const pmf = new Array(maxK + 1).fill(0);
    pmf[0] = Math.exp(-lam);
    for (let k = 1; k <= maxK; k++) {
      pmf[k] = (pmf[k - 1] * lam) / k;
    }
    return pmf;
  }

  function negBinPMF(mu, varMultiplier = 1.2, maxK = MAX_K) {
    const mean = Math.max(0.0001, mu);
    if (varMultiplier <= 1.001) {
      return poissonPMF(mean, maxK);
    }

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

  function getTotalPMF(homeMean, awayMean, distMode, varMultiplier, maxK = MAX_K) {
    const totalMean = Math.max(0.0001, (Number(homeMean) || 0) + (Number(awayMean) || 0));
    if (distMode !== "negbin" || (Number(varMultiplier) || 1) <= 1.001) {
      return poissonPMF(totalMean, maxK);
    }
    const rawVm = Math.max(1.0, Number(varMultiplier) || 1.2);
    const corrTotalVm = Math.max(1.02, 1 + (rawVm - 1) * 0.55);
    return negBinPMF(totalMean, corrTotalVm, maxK);
  }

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

    const total = pUnder + pPush + pOver;
    if (total < 1) {
      pOver += 1 - total;
    }
    return { pOver, pPush, pUnder };
  }

  function fairHalfLine(pmf) {
    let bestLine = 9.5;
    let bestDiff = Infinity;
    let bestOver = 0.5;
    for (let k = 4; k <= 16; k++) {
      const cand = k + 0.5;
      const { pOver } = lineProbabilities(pmf, cand);
      const diff = Math.abs(pOver - 0.5);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestLine = cand;
        bestOver = pOver;
      }
    }
    return { line: bestLine, pOver: bestOver };
  }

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

  function toDecimalOdds(rawOdds, format) {
    const val = Number(rawOdds);
    if (!Number.isFinite(val)) return null;

    if (format === "decimal") return val > 1.0 ? val : null;
    if (format === "hk") return val > 0 ? 1 + val : null;
    if (format === "malay") {
      if (val === 0 || val > 1 || val < -1) return null;
      return val > 0 ? 1 + val : 1 + 1 / Math.abs(val);
    }
    return null;
  }

  function evaluateBet(pWin, pPush, decimalOdds) {
    if (!decimalOdds || decimalOdds <= 1) return null;
    const pLose = Math.max(0, 1 - pWin - pPush);
    const b = decimalOdds - 1;
    const impliedProb = 1 / decimalOdds;
    const effectiveModelProb = pWin + pLose > 0 ? pWin / (pWin + pLose) : pWin;
    const ev = pWin * b - pLose;

    return {
      decimalOdds,
      impliedProb,
      effectiveModelProb,
      evPercent: ev * 100,
      edgePercent: (effectiveModelProb - impliedProb) * 100,
    };
  }

  function shiftPMF(remPMF, offset) {
    const c = Math.max(0, Math.round(Number(offset) || 0));
    if (c === 0) return remPMF.slice();
    const out = new Array(c + remPMF.length).fill(0);
    for (let r = 0; r < remPMF.length; r++) {
      out[c + r] = remPMF[r];
    }
    return out;
  }

  function estimateInPlayCorners(params) {
    const homePre = Math.max(0.05, Number(params.homeLambda) || 5.0);
    const awayPre = Math.max(0.05, Number(params.awayLambda) || 4.5);
    const fhShare = Math.min(0.65, Math.max(0.3, Number(params.fhShare) || 0.46));
    const shShare = 1 - fhShare;
    const scope = params.scope === "fh" ? "fh" : "ft";
    const maxMin = scope === "fh" ? 45 : 90;
    const minRaw = Number(params.minute);
    const minute = Number.isFinite(minRaw) ? Math.min(maxMin, Math.max(0, minRaw)) : (scope === "fh" ? 25 : 55);
    const hCorners = Math.max(0, Math.round(Number(params.homeCorners) || 0));
    const aCorners = Math.max(0, Math.round(Number(params.awayCorners) || 0));
    const curCorners = hCorners + aCorners;
    const hGoals = Math.max(0, Math.round(Number(params.homeScore) || 0));
    const aGoals = Math.max(0, Math.round(Number(params.awayScore) || 0));
    const hRed = Math.min(2, Math.max(0, Math.round(Number(params.homeRedCards) || 0)));
    const aRed = Math.min(2, Math.max(0, Math.round(Number(params.awayRedCards) || 0)));

    const INJ_1H = 2;
    const INJ_2H = 5;
    const EFF_1H = 45 + INJ_1H;
    const EFF_2H = 45 + INJ_2H;

    let remShareHome = 0;
    let remShareAway = 0;
    let elapsedShare = 0;

    if (scope === "fh") {
      const rem1H = minute >= 45 ? INJ_1H / EFF_1H : Math.max(0, (EFF_1H - minute) / EFF_1H);
      remShareHome = fhShare * rem1H;
      remShareAway = fhShare * rem1H;
      elapsedShare = fhShare * (1 - rem1H);
    } else if (minute < 45) {
      const rem1H = Math.max(0, (EFF_1H - minute) / EFF_1H);
      remShareHome = fhShare * rem1H + shShare;
      remShareAway = fhShare * rem1H + shShare;
      elapsedShare = fhShare * (1 - rem1H);
    } else if (minute === 45) {
      remShareHome = shShare;
      remShareAway = shShare;
      elapsedShare = fhShare;
    } else {
      const rem2H = Math.max(INJ_2H / EFF_2H, (90 + INJ_2H - minute) / EFF_2H);
      const lateBoost = minute > 70 ? 1 + 0.08 * Math.min(1, (minute - 70) / 20) : 1.0;
      remShareHome = shShare * rem2H * lateBoost;
      remShareAway = shShare * rem2H * lateBoost;
      elapsedShare = fhShare + shShare * Math.min(1, (minute - 45) / EFF_2H);
    }

    let favSide = "even";
    const diff = homePre - awayPre;
    if (diff >= 1.25) favSide = "home";
    else if (diff <= -1.25) favSide = "away";

    const timeUrgency = scope === "fh"
      ? 0.35 + 0.30 * Math.min(1, Math.max(0, minute / 45))
      : 0.55 + 0.65 * Math.min(1, Math.max(0, (minute - 15) / 60));
    const scaleFactor = (baseF) => 1 + (baseF - 1) * timeUrgency;

    const goalDiff = hGoals - aGoals;
    let hFactor = 1.0;
    let aFactor = 1.0;

    if (goalDiff === 0) {
      if (minute >= 68) {
        hFactor = favSide === "home" ? 1.12 : 1.06;
        aFactor = favSide === "away" ? 1.12 : 1.06;
      }
    } else if (Math.abs(goalDiff) === 1) {
      if (goalDiff < 0) {
        if (favSide === "home") {
          hFactor = scaleFactor(1.26);
          aFactor = scaleFactor(0.88);
        } else if (favSide === "away") {
          hFactor = scaleFactor(1.10);
          aFactor = scaleFactor(0.94);
        } else {
          hFactor = scaleFactor(1.15);
          aFactor = scaleFactor(0.92);
        }
      } else {
        if (favSide === "away") {
          aFactor = scaleFactor(1.25);
          hFactor = scaleFactor(0.88);
        } else if (favSide === "home") {
          aFactor = scaleFactor(1.10);
          hFactor = scaleFactor(0.93);
        } else {
          aFactor = scaleFactor(1.14);
          hFactor = scaleFactor(0.92);
        }
      }
    } else if (goalDiff >= 2) {
      hFactor = scaleFactor(0.80);
      aFactor = favSide === "away" ? scaleFactor(1.10) : scaleFactor(0.92);
    } else {
      aFactor = scaleFactor(0.80);
      hFactor = favSide === "home" ? scaleFactor(1.10) : scaleFactor(0.92);
    }

    const hRedOwnMult = hRed === 0 ? 1.0 : hRed === 1 ? 0.68 : 0.45;
    const hRedOppMult = hRed === 0 ? 1.0 : hRed === 1 ? 1.22 : 1.38;
    const aRedOwnMult = aRed === 0 ? 1.0 : aRed === 1 ? 0.68 : 0.45;
    const aRedOppMult = aRed === 0 ? 1.0 : aRed === 1 ? 1.22 : 1.38;

    hFactor = hFactor * hRedOwnMult * aRedOppMult;
    aFactor = aFactor * aRedOwnMult * hRedOppMult;

    const preTotal = Math.max(0.2, homePre + awayPre);
    let bayesianTempoMult = 1.0;
    if (minute >= 10 && elapsedShare > 0.08) {
      const PRIOR_WEIGHT = 0.65;
      const rawPosterior = (preTotal * PRIOR_WEIGHT + curCorners) / (preTotal * (PRIOR_WEIGHT + elapsedShare));
      bayesianTempoMult = Math.min(1.25, Math.max(0.78, rawPosterior));
    }

    let splitCornerTiltHome = 1.0;
    let splitCornerTiltAway = 1.0;
    if (curCorners >= 3 && minute >= 15) {
      const expHomeShare = homePre / preTotal;
      const actHomeShare = hCorners / curCorners;
      const shareDiff = actHomeShare - expHomeShare;
      splitCornerTiltHome = Math.min(1.08, Math.max(0.92, 1 - shareDiff * 0.22));
      splitCornerTiltAway = Math.min(1.08, Math.max(0.92, 1 + shareDiff * 0.22));
    }

    const remHomeLambda = Math.max(0.01, homePre * remShareHome * hFactor * bayesianTempoMult * splitCornerTiltHome);
    const remAwayLambda = Math.max(0.01, awayPre * remShareAway * aFactor * bayesianTempoMult * splitCornerTiltAway);
    const remTotalLambda = remHomeLambda + remAwayLambda;

    return {
      minute,
      currentCorners: curCorners,
      homeScore: hGoals,
      awayScore: aGoals,
      bayesianTempoMult,
      remHomeLambda,
      remAwayLambda,
      remTotalLambda,
      projFinalTotal: curCorners + remTotalLambda,
    };
  }

  global.CornerModel = {
    estimateExpectedCorners,
    estimateInPlayCorners,
    shiftPMF,
    getTotalPMF,
    lineProbabilities,
    fairHalfLine,
    centralRange,
    toDecimalOdds,
    evaluateBet,
  };
})(window);
