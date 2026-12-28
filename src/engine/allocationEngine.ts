import { ENGINE_CONFIG, type AllowedDuration } from './config';
import type { AllocationMix, MonthlySnapshot, StrategyResult, StrategyType } from './types';

/** Convert annual effective rate to monthly effective rate: (1 + r)^(1/12) - 1 */
export function annualToMonthlyRate(annualRate: number): number {
  return Math.pow(1 + annualRate, 1 / 12) - 1;
}

/** Exact future value with month-end contributions and constant monthly rate */
export function futureValueMonthEnd(
  currentCorpus: number,
  monthlyContribution: number,
  monthlyRate: number,
  months: number,
): number {
  if (months <= 0) return currentCorpus;
  if (monthlyRate === 0) {
    return currentCorpus + monthlyContribution * months;
  }
  const growth = Math.pow(1 + monthlyRate, months);
  return currentCorpus * growth + monthlyContribution * ((growth - 1) / monthlyRate);
}

/** Exact required month-end contribution to reach target from current corpus */
export function requiredMonthlyContribution(
  target: number,
  currentCorpus: number,
  monthlyRate: number,
  months: number,
): number {
  if (target <= currentCorpus || months <= 0) return 0;
  if (monthlyRate === 0) {
    return (target - currentCorpus) / months;
  }
  const growth = Math.pow(1 + monthlyRate, months);
  const numerator = target - currentCorpus * growth;
  if (numerator <= 0) return 0;
  return numerator / ((growth - 1) / monthlyRate);
}

/** Build a custom/preset AllocationMix from integer percentage weights (must sum to 100) */
export function buildAllocationMix(
  savingsPct: number,
  debtPct: number,
  equityPct: number,
  rates: { savingsAnnual: number; debtAnnual: number; equityAnnual: number },
): AllocationMix {
  const sW = savingsPct / 100;
  const dW = debtPct / 100;
  const eW = equityPct / 100;
  const portfolioRiskScore =
    sW * ENGINE_CONFIG.riskScoreAsset.savings +
    dW * ENGINE_CONFIG.riskScoreAsset.debt +
    eW * ENGINE_CONFIG.riskScoreAsset.equity;
  const expectedAnnualReturn =
    sW * rates.savingsAnnual + dW * rates.debtAnnual + eW * rates.equityAnnual;
  return {
    id: `${savingsPct}-${debtPct}-${equityPct}`,
    savingsPct,
    debtPct,
    equityPct,
    savingsWeight: sW,
    debtWeight: dW,
    equityWeight: eW,
    portfolioRiskScore,
    expectedAnnualReturn,
    expectedMonthlyRate: annualToMonthlyRate(expectedAnnualReturn),
  };
}

/** Generate all 231 candidate allocations on the fixed 5-percentage-point integer grid */
export function generateCandidateAllocations(rates: {
  savingsAnnual: number;
  debtAnnual: number;
  equityAnnual: number;
}): AllocationMix[] {
  const step = ENGINE_CONFIG.allocationStepPct;
  const mixes: AllocationMix[] = [];
  for (let s = 0; s <= 100; s += step) {
    for (let d = 0; d <= 100 - s; d += step) {
      const e = 100 - s - d;
      mixes.push(buildAllocationMix(s, d, e, rates));
    }
  }
  return mixes;
}

/** Build baseline constant-return monthly snapshot series */
export function buildBaselineSeries(params: {
  currentCorpus: number;
  monthlyContribution: number;
  durationMonths: number;
  allocation: AllocationMix;
  goalCostPV: number;
  inflationAnnual: number;
  savingsAnnual: number;
  debtAnnual: number;
  equityAnnual: number;
}): MonthlySnapshot[] {
  const rS = annualToMonthlyRate(params.savingsAnnual);
  const rD = annualToMonthlyRate(params.debtAnnual);
  const rE = annualToMonthlyRate(params.equityAnnual);

  let sBal = params.currentCorpus * params.allocation.savingsWeight;
  let dBal = params.currentCorpus * params.allocation.debtWeight;
  let eBal = params.currentCorpus * params.allocation.equityWeight;

  const series: MonthlySnapshot[] = [];
  for (let m = 1; m <= params.durationMonths; m++) {
    sBal = sBal * (1 + rS) + params.monthlyContribution * params.allocation.savingsWeight;
    dBal = dBal * (1 + rD) + params.monthlyContribution * params.allocation.debtWeight;
    eBal = eBal * (1 + rE) + params.monthlyContribution * params.allocation.equityWeight;
    series.push({
      month: m,
      savingsBalance: sBal,
      debtBalance: dBal,
      equityBalance: eBal,
      totalBalance: sBal + dBal + eBal,
      contributionMade: params.monthlyContribution,
      targetToDate: params.goalCostPV * Math.pow(1 + params.inflationAnnual, m / 12),
      equityMonthlyReturnUsed: rE,
      annualInflationUsed: params.inflationAnnual,
      savingsAnnualUsed: params.savingsAnnual,
      debtAnnualUsed: params.debtAnnual,
    });
  }
  return series;
}

export function evaluateMixAsStrategy(params: {
  mix: AllocationMix;
  strategyType: StrategyType | 'custom_active_blend';
  label: string;
  description: string;
  currentCorpus: number;
  monthlyContribution: number;
  goalTarget: number;
  goalCostPV: number;
  durationMonths: AllowedDuration;
  inflationAnnual: number;
  savingsAnnual: number;
  debtAnnual: number;
  equityAnnual: number;
}): StrategyResult {
  const { mix, durationMonths, goalTarget, currentCorpus, monthlyContribution } = params;
  // Use drifting-sleeve end balance for total honesty and parity with multi-month simulation
  const series = buildBaselineSeries({
    currentCorpus,
    monthlyContribution,
    durationMonths,
    allocation: mix,
    goalCostPV: params.goalCostPV,
    inflationAnnual: params.inflationAnnual,
    savingsAnnual: params.savingsAnnual,
    debtAnnual: params.debtAnnual,
    equityAnnual: params.equityAnnual,
  });
  const blendedProjectedCorpus = futureValueMonthEnd(
    currentCorpus,
    monthlyContribution,
    mix.expectedMonthlyRate,
    durationMonths,
  );
  const reqP = requiredMonthlyContribution(
    goalTarget,
    currentCorpus,
    mix.expectedMonthlyRate,
    durationMonths,
  );
  const shortfall = Math.max(0, goalTarget - blendedProjectedCorpus);
  const surplus = Math.max(0, blendedProjectedCorpus - goalTarget);
  const fundedRatioPct = goalTarget > 0 ? (blendedProjectedCorpus / goalTarget) * 100 : 100;

  return {
    strategyType: params.strategyType,
    label: params.label,
    description: params.description,
    allocation: mix,
    monthlyContributionUsed: monthlyContribution,
    requiredMonthlyContribution: reqP,
    projectedCorpus: blendedProjectedCorpus,
    targetAmount: goalTarget,
    fundingShortfall: shortfall,
    fundingSurplus: surplus,
    fundedRatioPct,
    meetsThreshold: fundedRatioPct / 100 >= ENGINE_CONFIG.riskMinFundedRatioThreshold,
    riskScore: mix.portfolioRiskScore,
    assumptionsSummary: [
      `Savings ${(params.savingsAnnual * 100).toFixed(1)}% p.a. · Debt ${(params.debtAnnual * 100).toFixed(1)}% p.a. · Equity ${(params.equityAnnual * 100).toFixed(1)}% p.a. (expected baseline)`,
      `Goal inflation ${(params.inflationAnnual * 100).toFixed(1)}% p.a. · No safety buffer added`,
      `Deterministic expected-value projection (no probability of success computed)`,
    ],
    monthlySeries: series,
  };
}

/**
 * Evaluates all eligible mixes (D <= permittedRisk) and returns:
 * - Goal Achievement: max FV/G, tie-break lowest risk score, lowest equity, highest savings
 * - Risk Minimisation: lowest risk score meeting >= 95% funded ratio proxy, tie-break max FV/G;
 *   fallback if none meets 95%: lowest risk score, tie-break max FV/G
 * - Distinct ranked alternatives for "Explore alternatives"
 */
export function selectStrategies(params: {
  permittedRisk: number;
  currentCorpus: number;
  monthlyContribution: number;
  goalTarget: number;
  goalCostPV: number;
  durationMonths: AllowedDuration;
  inflationAnnual: number;
  savingsAnnual: number;
  debtAnnual: number;
  equityAnnual: number;
}): {
  goalAchievement: StrategyResult;
  riskMinimisation: StrategyResult;
  alternatives: StrategyResult[];
} {
  const candidates = generateCandidateAllocations({
    savingsAnnual: params.savingsAnnual,
    debtAnnual: params.debtAnnual,
    equityAnnual: params.equityAnnual,
  });

  // Integer-epsilon guard so D=50.00000000000001 never excludes D=50
  const eligible = candidates.filter((c) => c.portfolioRiskScore <= params.permittedRisk + 1e-9);
  const pool = eligible.length > 0 ? eligible : [candidates.find((c) => c.savingsPct === 100)!];

  const evaluated = pool.map((mix) =>
    evaluateMixAsStrategy({
      mix,
      strategyType: 'goal_achievement',
      label: `${mix.savingsPct}/${mix.debtPct}/${mix.equityPct} Mix`,
      description: `Proxy risk score ${mix.portfolioRiskScore.toFixed(1)} · Expected annual return ${(mix.expectedAnnualReturn * 100).toFixed(2)}%`,
      currentCorpus: params.currentCorpus,
      monthlyContribution: params.monthlyContribution,
      goalTarget: params.goalTarget,
      goalCostPV: params.goalCostPV,
      durationMonths: params.durationMonths,
      inflationAnnual: params.inflationAnnual,
      savingsAnnual: params.savingsAnnual,
      debtAnnual: params.debtAnnual,
      equityAnnual: params.equityAnnual,
    }),
  );

  // Goal Achievement: max projected corpus (equiv. max FV/G), tie-break min risk, min equity, max savings
  const gaSorted = [...evaluated].sort((a, b) => {
    const diffFV = b.projectedCorpus - a.projectedCorpus;
    if (Math.abs(diffFV) > 1e-6) return diffFV;
    const diffRisk = a.riskScore - b.riskScore;
    if (Math.abs(diffRisk) > 1e-6) return diffRisk;
    const diffEq = a.allocation.equityPct - b.allocation.equityPct;
    if (diffEq !== 0) return diffEq;
    return b.allocation.savingsPct - a.allocation.savingsPct;
  });

  // Risk Minimisation: lowest risk meeting 95% funded-ratio proxy; fallback lowest risk overall
  const threshold = ENGINE_CONFIG.riskMinFundedRatioThreshold * 100;
  const meetingThreshold = evaluated.filter((e) => e.fundedRatioPct >= threshold - 1e-9);
  const rmPool = meetingThreshold.length > 0 ? meetingThreshold : evaluated;
  const rmSorted = [...rmPool].sort((a, b) => {
    const diffRisk = a.riskScore - b.riskScore;
    if (Math.abs(diffRisk) > 1e-6) return diffRisk;
    const diffFV = b.projectedCorpus - a.projectedCorpus;
    if (Math.abs(diffFV) > 1e-6) return diffFV;
    const diffEq = a.allocation.equityPct - b.allocation.equityPct;
    if (diffEq !== 0) return diffEq;
    return b.allocation.savingsPct - a.allocation.savingsPct;
  });

  const gaPick = gaSorted[0];
  const rmPick = rmSorted[0];

  const goalAchievement: StrategyResult = {
    ...gaPick,
    strategyType: 'goal_achievement',
    label: 'Goal Achievement',
    description:
      'Maximises projected goal value within your permitted risk limit using the configured 5% allocation grid.',
  };

  const riskMinimisation: StrategyResult = {
    ...rmPick,
    strategyType: 'risk_minimisation',
    label: 'Risk Minimisation',
    description:
      meetingThreshold.length > 0
        ? `Lowest-risk mix reaching at least the ${(ENGINE_CONFIG.riskMinFundedRatioThreshold * 100).toFixed(0)}% deterministic funded-ratio proxy.`
        : `No eligible mix reached the ${(ENGINE_CONFIG.riskMinFundedRatioThreshold * 100).toFixed(0)}% funded-ratio proxy, so the lowest-risk eligible mix is selected.`,
  };

  // Curate top distinct alternatives across risk tiers so users see meaningful trade-offs
  const seen = new Set<string>([goalAchievement.allocation.id, riskMinimisation.allocation.id]);
  const alternatives: StrategyResult[] = [];
  for (const item of gaSorted) {
    if (seen.has(item.allocation.id)) continue;
    // Prefer visually distinct mixes (at least 10pp step apart or filling up to 8 choices)
    if (
      alternatives.length < 8 &&
      (alternatives.length < 4 ||
        alternatives.every(
          (ex) =>
            Math.abs(ex.allocation.equityPct - item.allocation.equityPct) >= 10 ||
            Math.abs(ex.allocation.debtPct - item.allocation.debtPct) >= 10,
        ))
    ) {
      seen.add(item.allocation.id);
      alternatives.push({
        ...item,
        label: `Alternative ${alternatives.length + 1}`,
        description: `${item.allocation.savingsPct}% Savings · ${item.allocation.debtPct}% Debt · ${item.allocation.equityPct}% Equity (risk ${item.riskScore.toFixed(1)})`,
      });
    }
  }

  return { goalAchievement, riskMinimisation, alternatives };
}
