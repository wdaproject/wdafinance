/**
 * WDA Finance — Pure Financial Mathematics Engine
 *
 * All functions operate at full IEEE-754 double precision with NO intermediate
 * rounding. Presentation formatting belongs exclusively in UI layers.
 */

export function simpleInterest(principal: number, rateDecimal: number, years: number) {
  const interest = principal * rateDecimal * years;
  const total = principal + interest;
  return { interest, total };
}

export function compoundInterest(
  principal: number,
  annualRateDecimal: number,
  years: number,
  compoundingPerYear: number,
  periodicContribution = 0,
) {
  const n = compoundingPerYear;
  const totalPeriods = years * n;
  const periodicRate = annualRateDecimal / n;

  const principalFuture =
    periodicRate === 0 ? principal : principal * Math.pow(1 + periodicRate, totalPeriods);

  const contributionFuture =
    periodicContribution === 0
      ? 0
      : periodicRate === 0
        ? periodicContribution * totalPeriods
        : periodicContribution * ((Math.pow(1 + periodicRate, totalPeriods) - 1) / periodicRate);

  const futureValue = principalFuture + contributionFuture;
  const totalContributions = principal + periodicContribution * totalPeriods;
  const totalInterest = futureValue - totalContributions;
  const effectiveAnnualRate = Math.pow(1 + periodicRate, n) - 1;

  return {
    futureValue,
    principalFuture,
    contributionFuture,
    totalContributions,
    totalInterest,
    effectiveAnnualRate,
  };
}

export function presentValue(
  futureValue: number,
  annualRateDecimal: number,
  years: number,
  compoundingPerYear = 1,
): number {
  const periodicRate = annualRateDecimal / compoundingPerYear;
  const totalPeriods = years * compoundingPerYear;
  return futureValue / Math.pow(1 + periodicRate, totalPeriods);
}

export function futureValue(
  presentVal: number,
  annualRateDecimal: number,
  years: number,
  compoundingPerYear = 1,
): number {
  const periodicRate = annualRateDecimal / compoundingPerYear;
  const totalPeriods = years * compoundingPerYear;
  return presentVal * Math.pow(1 + periodicRate, totalPeriods);
}

export function cagr(beginValue: number, endValue: number, years: number): number {
  return Math.pow(endValue / beginValue, 1 / years) - 1;
}

export function roi(initialCost: number, finalValue: number): { netProfit: number; roiDecimal: number } {
  const netProfit = finalValue - initialCost;
  return { netProfit, roiDecimal: netProfit / initialCost };
}

export function npv(discountRateDecimal: number, cashFlows: number[]): number {
  return cashFlows.reduce((acc, cf, t) => acc + cf / Math.pow(1 + discountRateDecimal, t), 0);
}

export function npvDerivative(discountRateDecimal: number, cashFlows: number[]): number {
  return cashFlows.reduce((acc, cf, t) => {
    if (t === 0) return acc;
    return acc - (t * cf) / Math.pow(1 + discountRateDecimal, t + 1);
  }, 0);
}

/**
 * Solves IRR via Newton-Raphson with safeguarded bisection fallback.
 * Returns null if cash flows do not change sign or no root converges.
 */
export function irr(cashFlows: number[], maxIterations = 200, tolerance = 1e-10): number | null {
  const hasPositive = cashFlows.some((cf) => cf > 0);
  const hasNegative = cashFlows.some((cf) => cf < 0);
  if (!hasPositive || !hasNegative || cashFlows.length < 2) return null;

  // Try Newton-Raphson from a few standard starting guesses
  const guesses = [0.1, 0.05, 0.25, -0.1, 0.5];
  for (const initial of guesses) {
    let rate = initial;
    for (let i = 0; i < maxIterations; i++) {
      if (rate <= -0.999999) break;
      const val = npv(rate, cashFlows);
      if (!Number.isFinite(val)) break;
      if (Math.abs(val) < tolerance) return rate;
      const deriv = npvDerivative(rate, cashFlows);
      if (!Number.isFinite(deriv) || Math.abs(deriv) < 1e-14) break;
      const next = rate - val / deriv;
      if (next <= -0.999999 || !Number.isFinite(next)) break;
      if (Math.abs(next - rate) < tolerance) return next;
      rate = next;
    }
  }

  // Bisection fallback across [-0.99, 10]
  let low = -0.99;
  let high = 10;
  let fLow = npv(low, cashFlows);
  let fHigh = npv(high, cashFlows);
  if (fLow * fHigh > 0) return null;

  for (let i = 0; i < 300; i++) {
    const mid = (low + high) / 2;
    const fMid = npv(mid, cashFlows);
    if (Math.abs(fMid) < tolerance || Math.abs(high - low) < tolerance) {
      return mid;
    }
    if (fLow * fMid < 0) {
      high = mid;
      fHigh = fMid;
    } else {
      low = mid;
      fLow = fMid;
    }
  }

  return null;
}

export function wacc(
  equityValue: number,
  debtValue: number,
  costOfEquityDecimal: number,
  costOfDebtDecimal: number,
  taxRateDecimal: number,
) {
  const totalCapital = equityValue + debtValue;
  const equityWeight = equityValue / totalCapital;
  const debtWeight = debtValue / totalCapital;
  const afterTaxCostOfDebt = costOfDebtDecimal * (1 - taxRateDecimal);
  const waccDecimal = equityWeight * costOfEquityDecimal + debtWeight * afterTaxCostOfDebt;
  return {
    totalCapital,
    equityWeight,
    debtWeight,
    afterTaxCostOfDebt,
    waccDecimal,
  };
}

export function capm(riskFreeDecimal: number, beta: number, marketReturnDecimal: number) {
  const equityRiskPremium = marketReturnDecimal - riskFreeDecimal;
  const expectedReturn = riskFreeDecimal + beta * equityRiskPremium;
  return { equityRiskPremium, expectedReturn };
}

export interface AmortisationRow {
  period: number;
  payment: number;
  interest: number;
  principal: number;
  balance: number;
}

export function loanAmortisation(principal: number, annualRateDecimal: number, years: number, paymentsPerYear = 12) {
  const totalPayments = Math.round(years * paymentsPerYear);
  const periodicRate = annualRateDecimal / paymentsPerYear;

  const payment =
    periodicRate === 0
      ? principal / totalPayments
      : (principal * (periodicRate * Math.pow(1 + periodicRate, totalPayments))) /
        (Math.pow(1 + periodicRate, totalPayments) - 1);

  const schedule: AmortisationRow[] = [];
  let balance = principal;
  let totalInterest = 0;

  for (let period = 1; period <= totalPayments; period++) {
    const interest = balance * periodicRate;
    const principalPaid = period === totalPayments ? balance : Math.min(balance, payment - interest);
    const actualPayment = principalPaid + interest;
    balance = Math.max(0, balance - principalPaid);
    totalInterest += interest;
    schedule.push({
      period,
      payment: actualPayment,
      interest,
      principal: principalPaid,
      balance,
    });
  }

  return {
    payment,
    totalPayments,
    totalPaid: principal + totalInterest,
    totalInterest,
    schedule,
  };
}

export function bondPrice(
  faceValue: number,
  couponRateDecimal: number,
  ytmDecimal: number,
  yearsToMaturity: number,
  frequency = 2,
): number {
  const totalPeriods = Math.round(yearsToMaturity * frequency);
  const coupon = (faceValue * couponRateDecimal) / frequency;
  const r = ytmDecimal / frequency;
  let price = 0;
  for (let t = 1; t <= totalPeriods; t++) {
    price += coupon / Math.pow(1 + r, t);
  }
  price += faceValue / Math.pow(1 + r, totalPeriods);
  return price;
}

export function bondMacaulayDuration(
  faceValue: number,
  couponRateDecimal: number,
  ytmDecimal: number,
  yearsToMaturity: number,
  frequency = 2,
): { macaulayYears: number; modifiedYears: number; currentPrice: number } {
  const totalPeriods = Math.round(yearsToMaturity * frequency);
  const coupon = (faceValue * couponRateDecimal) / frequency;
  const r = ytmDecimal / frequency;
  const price = bondPrice(faceValue, couponRateDecimal, ytmDecimal, yearsToMaturity, frequency);

  let weightedPvSum = 0;
  for (let t = 1; t <= totalPeriods; t++) {
    const cf = t === totalPeriods ? coupon + faceValue : coupon;
    const pv = cf / Math.pow(1 + r, t);
    weightedPvSum += (t / frequency) * pv;
  }

  const macaulayYears = weightedPvSum / price;
  const modifiedYears = macaulayYears / (1 + r);
  return { macaulayYears, modifiedYears, currentPrice: price };
}

/**
 * Solves Bond Yield to Maturity (annual nominal yield) via bisection.
 */
export function bondYieldToMaturity(
  faceValue: number,
  couponRateDecimal: number,
  marketPrice: number,
  yearsToMaturity: number,
  frequency = 2,
): number | null {
  let low = 0.00001;
  let high = 1.5; // 150% annualized upper bound
  const fLow = bondPrice(faceValue, couponRateDecimal, low, yearsToMaturity, frequency) - marketPrice;
  const fHigh = bondPrice(faceValue, couponRateDecimal, high, yearsToMaturity, frequency) - marketPrice;

  if (fLow * fHigh > 0) return null;

  for (let i = 0; i < 200; i++) {
    const mid = (low + high) / 2;
    const diff = bondPrice(faceValue, couponRateDecimal, mid, yearsToMaturity, frequency) - marketPrice;
    if (Math.abs(diff) < 1e-10 || Math.abs(high - low) < 1e-10) {
      return mid;
    }
    if (fLow * diff < 0) {
      high = mid;
    } else {
      low = mid;
    }
  }
  return (low + high) / 2;
}

export function dividendYield(annualDividendPerShare: number, sharePrice: number, shares = 1) {
  const yieldDecimal = annualDividendPerShare / sharePrice;
  const annualIncome = annualDividendPerShare * shares;
  const positionValue = sharePrice * shares;
  return { yieldDecimal, annualIncome, positionValue };
}

export function peRatio(sharePrice: number, eps: number) {
  const pe = sharePrice / eps;
  const earningsYield = eps / sharePrice;
  return { pe, earningsYield };
}

export function sharpeRatio(
  portfolioReturnDecimal: number,
  riskFreeDecimal: number,
  volatilityDecimal: number,
) {
  const excessReturn = portfolioReturnDecimal - riskFreeDecimal;
  return { excessReturn, sharpe: excessReturn / volatilityDecimal };
}

export function portfolioReturn(weights: number[], returnsDecimal: number[]) {
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  const expectedReturn = weights.reduce((acc, w, i) => acc + w * returnsDecimal[i], 0);
  return { totalWeight, expectedReturn };
}

export function twoAssetPortfolioRisk(
  w1: number,
  w2: number,
  vol1Decimal: number,
  vol2Decimal: number,
  correlation: number,
) {
  const term1 = w1 * w1 * vol1Decimal * vol1Decimal;
  const term2 = w2 * w2 * vol2Decimal * vol2Decimal;
  const covariance = correlation * vol1Decimal * vol2Decimal;
  const covTerm = 2 * w1 * w2 * covariance;
  const variance = Math.max(0, term1 + term2 + covTerm);
  const volatility = Math.sqrt(variance);
  const weightedAvgVol = w1 * vol1Decimal + w2 * vol2Decimal;
  const diversificationBenefit = weightedAvgVol - volatility;
  return { variance, volatility, covariance, diversificationBenefit, weightedAvgVol };
}

/**
 * Standard normal PDF & Abramowitz-Stegun CDF approximation (max error < 7.5e-8).
 */
export function normalPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

export function normalCdf(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989422804014327 * Math.exp((-x * x) / 2);
  const p =
    d *
    t *
    (0.31938153 +
      t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x >= 0 ? 1 - p : p;
}

export function blackScholes(
  spot: number,
  strike: number,
  timeYears: number,
  riskFreeDecimal: number,
  volatilityDecimal: number,
  dividendYieldDecimal = 0,
) {
  const sqrtT = Math.sqrt(timeYears);
  const d1 =
    (Math.log(spot / strike) +
      (riskFreeDecimal - dividendYieldDecimal + 0.5 * volatilityDecimal * volatilityDecimal) *
        timeYears) /
    (volatilityDecimal * sqrtT);
  const d2 = d1 - volatilityDecimal * sqrtT;

  const discSpot = spot * Math.exp(-dividendYieldDecimal * timeYears);
  const discStrike = strike * Math.exp(-riskFreeDecimal * timeYears);

  const nd1 = normalCdf(d1);
  const nd2 = normalCdf(d2);
  const nNegD1 = normalCdf(-d1);
  const nNegD2 = normalCdf(-d2);

  const callPrice = discSpot * nd1 - discStrike * nd2;
  const putPrice = discStrike * nNegD2 - discSpot * nNegD1;

  const gamma =
    (Math.exp(-dividendYieldDecimal * timeYears) * normalPdf(d1)) /
    (spot * volatilityDecimal * sqrtT);
  const vega = (discSpot * normalPdf(d1) * sqrtT) / 100; // per 1% vol change

  const callDelta = Math.exp(-dividendYieldDecimal * timeYears) * nd1;
  const putDelta = -Math.exp(-dividendYieldDecimal * timeYears) * nNegD1;

  const callTheta =
    (-(discSpot * normalPdf(d1) * volatilityDecimal) / (2 * sqrtT) -
      riskFreeDecimal * discStrike * nd2 +
      dividendYieldDecimal * discSpot * nd1) /
    365;
  const putTheta =
    (-(discSpot * normalPdf(d1) * volatilityDecimal) / (2 * sqrtT) +
      riskFreeDecimal * discStrike * nNegD2 -
      dividendYieldDecimal * discSpot * nNegD1) /
    365;

  const callRho = (strike * timeYears * Math.exp(-riskFreeDecimal * timeYears) * nd2) / 100;
  const putRho = (-strike * timeYears * Math.exp(-riskFreeDecimal * timeYears) * nNegD2) / 100;

  return {
    d1,
    d2,
    callPrice,
    putPrice,
    callDelta,
    putDelta,
    gamma,
    vega,
    callTheta,
    putTheta,
    callRho,
    putRho,
  };
}

export function maximumDrawdown(values: number[]) {
  let peak = values[0];
  let peakIndex = 0;
  let maxDd = 0;
  let ddPeakIndex = 0;
  let ddTroughIndex = 0;
  const series: number[] = [];

  for (let i = 0; i < values.length; i++) {
    const val = values[i];
    if (val > peak) {
      peak = val;
      peakIndex = i;
    }
    const dd = peak === 0 ? 0 : (val - peak) / peak; // negative or 0
    series.push(dd);
    if (dd < maxDd) {
      maxDd = dd;
      ddPeakIndex = peakIndex;
      ddTroughIndex = i;
    }
  }

  return {
    maxDrawdownDecimal: maxDd, // e.g. -0.25 means -25%
    peakValue: values[ddPeakIndex],
    troughValue: values[ddTroughIndex],
    peakIndex: ddPeakIndex,
    troughIndex: ddTroughIndex,
    drawdownSeries: series,
  };
}

export function parametricVar(
  portfolioValue: number,
  expectedDailyReturnDecimal: number,
  dailyVolatilityDecimal: number,
  confidenceLevel: 0.9 | 0.95 | 0.99,
  horizonDays: number,
) {
  const zMap: Record<number, number> = {
    0.9: 1.2815515655446,
    0.95: 1.64485362695147,
    0.99: 2.32634787404084,
  };
  const z = zMap[confidenceLevel] ?? 1.64485362695147;
  const horizonMean = expectedDailyReturnDecimal * horizonDays;
  const horizonVol = dailyVolatilityDecimal * Math.sqrt(horizonDays);
  const varPercent = Math.max(0, -(horizonMean - z * horizonVol));
  const varDollar = portfolioValue * varPercent;
  // Normal distribution Expected Shortfall (CVaR)
  const cvarMultiplier = normalPdf(z) / (1 - confidenceLevel);
  const cvarPercent = Math.max(0, -(horizonMean - cvarMultiplier * horizonVol));
  const cvarDollar = portfolioValue * cvarPercent;

  return { zScore: z, horizonVol, varPercent, varDollar, cvarPercent, cvarDollar };
}
