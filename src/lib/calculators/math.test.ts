import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  blackScholes,
  bondMacaulayDuration,
  bondPrice,
  bondYieldToMaturity,
  cagr,
  capm,
  compoundInterest,
  dividendYield,
  futureValue,
  irr,
  loanAmortisation,
  maximumDrawdown,
  normalCdf,
  npv,
  parametricVar,
  peRatio,
  portfolioReturn,
  presentValue,
  roi,
  sharpeRatio,
  simpleInterest,
  twoAssetPortfolioRisk,
  wacc,
} from './math.ts';

function approxEqual(actual: number, expected: number, tolerance = 1e-4, msg?: string) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    msg ?? `Expected ${actual} to be within ${tolerance} of ${expected}`,
  );
}

describe('WDA Finance Calculation Engine', () => {
  it('computes simple interest accurately', () => {
    const res = simpleInterest(10000, 0.06, 5);
    approxEqual(res.interest, 3000);
    approxEqual(res.total, 13000);
  });

  it('computes compound interest with monthly contributions', () => {
    const res = compoundInterest(10000, 0.07, 10, 12, 200);
    // Reference: 10000*(1+0.07/12)^120 + 200*(((1+0.07/12)^120 - 1)/(0.07/12))
    approxEqual(res.futureValue, 54713.58, 0.05);
    approxEqual(res.totalContributions, 34000, 0.01);
    approxEqual(res.effectiveAnnualRate, Math.pow(1 + 0.07 / 12, 12) - 1, 1e-9);
  });

  it('preserves PV / FV inverse identity', () => {
    const fv = futureValue(25000, 0.08, 12, 4);
    const pv = presentValue(fv, 0.08, 12, 4);
    approxEqual(pv, 25000, 1e-8);
  });

  it('computes CAGR and ROI accurately', () => {
    approxEqual(cagr(100, 200, 10), Math.pow(2, 0.1) - 1, 1e-9);
    const r = roi(25000, 34750);
    approxEqual(r.netProfit, 9750);
    approxEqual(r.roiDecimal, 0.39);
  });

  it('computes NPV and solves IRR such that NPV(IRR) = 0', () => {
    const cfs = [-100000, 32000, 36000, 41000, 38000];
    const n = npv(0.1, cfs);
    approxEqual(n, 15601.39, 0.05);
    const solvedIrr = irr(cfs);
    assert.ok(solvedIrr !== null);
    approxEqual(npv(solvedIrr, cfs), 0, 1e-7);
    assert.equal(irr([-100, -50, -25]), null);
  });

  it('computes WACC and CAPM accurately', () => {
    const w = wacc(700, 300, 0.095, 0.052, 0.21);
    approxEqual(w.afterTaxCostOfDebt, 0.04108, 1e-6);
    approxEqual(w.waccDecimal, 0.7 * 0.095 + 0.3 * 0.04108, 1e-9);

    const c = capm(0.0425, 1.15, 0.095);
    approxEqual(c.equityRiskPremium, 0.0525, 1e-9);
    approxEqual(c.expectedReturn, 0.102875, 1e-9);
  });

  it('amortises a fixed loan completely to zero balance', () => {
    const loan = loanAmortisation(250000, 0.06, 30, 12);
    approxEqual(loan.payment, 1498.88, 0.02);
    assert.equal(loan.schedule.length, 360);
    approxEqual(loan.schedule[359].balance, 0, 1e-6);
    approxEqual(loan.totalPaid, 250000 + loan.totalInterest, 1e-6);
  });

  it('prices a par bond at face value and solves YTM accurately', () => {
    approxEqual(bondPrice(1000, 0.05, 0.05, 10, 2), 1000, 1e-6);
    const marketPx = bondPrice(1000, 0.045, 0.058, 7, 2);
    const ytm = bondYieldToMaturity(1000, 0.045, marketPx, 7, 2);
    assert.ok(ytm !== null);
    approxEqual(ytm, 0.058, 1e-6);
    const dur = bondMacaulayDuration(1000, 0.045, 0.058, 7, 2);
    assert.ok(dur.macaulayYears > 0 && dur.macaulayYears < 7);
    assert.ok(dur.modifiedYears < dur.macaulayYears);
  });

  it('computes stock & portfolio metrics accurately', () => {
    approxEqual(dividendYield(3.6, 90, 100).yieldDecimal, 0.04, 1e-9);
    approxEqual(peRatio(165, 7.5).pe, 22, 1e-9);
    approxEqual(sharpeRatio(0.115, 0.0425, 0.14).sharpe, 0.517857, 1e-5);
    approxEqual(portfolioReturn([0.6, 0.4], [0.1, 0.05]).expectedReturn, 0.08, 1e-9);
    const risk = twoAssetPortfolioRisk(0.6, 0.4, 0.16, 0.07, 0.2);
    assert.ok(risk.diversificationBenefit > 0);
  });

  it('verifies Black-Scholes put-call parity and standard normal CDF', () => {
    approxEqual(normalCdf(0), 0.5, 1e-6);
    approxEqual(normalCdf(1.959964), 0.975, 1e-5);

    const S = 100;
    const K = 105;
    const T = 0.5;
    const r = 0.045;
    const q = 0.01;
    const bs = blackScholes(S, K, T, r, 0.24, q);
    // Put-Call Parity: C - P = S*e^(-qT) - K*e^(-rT)
    approxEqual(
      bs.callPrice - bs.putPrice,
      S * Math.exp(-q * T) - K * Math.exp(-r * T),
      1e-6,
      'Put-call parity failed',
    );
    assert.ok(bs.callDelta > 0 && bs.callDelta < 1);
    assert.ok(bs.putDelta < 0 && bs.putDelta > -1);
  });

  it('computes maximum drawdown and parametric VaR', () => {
    const mdd = maximumDrawdown([100, 120, 140, 105, 84, 110, 145]);
    approxEqual(mdd.maxDrawdownDecimal, -0.4, 1e-9);
    assert.equal(mdd.peakValue, 140);
    assert.equal(mdd.troughValue, 84);

    const v = parametricVar(1000000, 0.0004, 0.012, 0.95, 10);
    assert.ok(v.varDollar > 0);
    assert.ok(v.cvarDollar > v.varDollar);
  });
});
