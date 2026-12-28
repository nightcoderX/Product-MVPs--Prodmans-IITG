import { annualToMonthlyRate } from './allocationEngine';
import type { AllowedDuration } from './config';
import { computeGoalTarget, evaluateFeasibilityStatus } from './financialEngine';
import { getScenarioById, NORMAL_FEED } from './syntheticMarketData';
import type {
  AllocationMix,
  BaselinePlanVersion,
  CanonicalInputs,
  FeasibilityStatus,
  MonthlySnapshot,
  ScenarioInputsOverride,
  ScenarioResult,
} from './types';

/**
 * Deterministic multi-month drifting-sleeve scenario simulation engine.
 * Approved rules:
 * - Equity shock multiplier applies onto normal monthly equity growth factor: (1 + r_normal) * multiplier - 1.
 * - Drifting sleeves with NO automatic rebalancing.
 * - New month-end contributions allocated by original target weights (ws, wd, we).
 * - Months 25–36 always revert to baseline assumptions (synthetic events never auto-extend).
 * - Contribution ceiling strictly enforced: Ca = min(Cmax, max(0, I_m - E)).
 * - M14 strictly disabled until upper rate-change bound is explicitly configured.
 */
export function runScenarioSimulation(params: {
  inputs: CanonicalInputs;
  baseline: BaselinePlanVersion;
  permittedRisk: number;
  override: ScenarioInputsOverride;
}): { result: ScenarioResult | null; error: string | null } {
  const { inputs, baseline, permittedRisk, override } = params;
  const scenario = getScenarioById(override.scenarioId);

  if (scenario && !scenario.enabled) {
    return {
      result: null,
      error: scenario.disabledReason ?? `Scenario ${scenario.id} is disabled in this build.`,
    };
  }

  const durationMonths = (override.durationMonthsOverride ?? baseline.durationMonths) as AllowedDuration;
  const allocation = override.allocationOverride ?? baseline.allocation;
  const goalCostPV = inputs.goal.currentCost ?? 0;
  const baseIncome = inputs.profile.monthlyIncome ?? 0;
  const essentialExpenses = inputs.finances.monthlyEssentialExpenses ?? 0;
  const declaredMax = inputs.finances.declaredMaxContribution ?? 0;

  const baseSavingsAnnual = inputs.savingsAnnualReturn;
  const baseDebtAnnual = inputs.debtAnnualReturn;
  const baseEquityAnnual = inputs.equityAnnualReturn;
  const baseInflationAnnual = inputs.inflationAnnual;
  const baseEquityMonthly = annualToMonthlyRate(baseEquityAnnual);

  const baselineContribution =
    override.monthlyContributionOverride !== undefined
      ? override.monthlyContributionOverride
      : baseline.monthlyContribution;

  // Determine starting corpus (baseline active corpus or manual override carried in baseline)
  const startCorpus = baseline.currentGoalCorpus;

  // Build baseline reference curve for the same duration & allocation (no events, constant baseline rates)
  let bS = startCorpus * allocation.savingsWeight;
  let bD = startCorpus * allocation.debtWeight;
  let bE = startCorpus * allocation.equityWeight;
  const bRS = annualToMonthlyRate(baseSavingsAnnual);
  const bRD = annualToMonthlyRate(baseDebtAnnual);
  const bRE = baseEquityMonthly;

  for (let m = 1; m <= durationMonths; m++) {
    bS = bS * (1 + bRS) + baseline.monthlyContribution * allocation.savingsWeight;
    bD = bD * (1 + bRD) + baseline.monthlyContribution * allocation.debtWeight;
    bE = bE * (1 + bRE) + baseline.monthlyContribution * allocation.equityWeight;
  }
  const baselineTarget = computeGoalTarget(goalCostPV, baseInflationAnnual, durationMonths);
  const baselineCorpusEnd = bS + bD + bE;
  const baselineShortfall = Math.max(0, baselineTarget - baselineCorpusEnd);

  // Drifting-sleeve simulation with scenario events
  let sBal = startCorpus * allocation.savingsWeight;
  let dBal = startCorpus * allocation.debtWeight;
  let eBal = startCorpus * allocation.equityWeight;
  let runningTarget = goalCostPV;

  const series: MonthlySnapshot[] = [];
  const missedContributionMonths: number[] = [];
  const notes: string[] = [];

  const events = scenario?.events ?? [];
  let hasInflationOverride = false;
  let hasDurationExtendNote = false;

  for (let m = 1; m <= durationMonths; m++) {
    // Active events strictly capped to month <= 24; months 25–36 always revert to baseline
    const activeEvents =
      m <= 24 ? events.filter((ev) => m >= ev.startMonth && m <= ev.endMonth) : [];

    if (m === 25 && events.length > 0 && !hasDurationExtendNote) {
      hasDurationExtendNote = true;
      notes.push('Months 25–36 automatically revert to baseline assumptions.');
    }

    // Normal monthly equity return: either Normal_Feed synthetic demo (m <= 24) or 10% p.a. expected baseline
    let eqNormalMonthly = baseEquityMonthly;
    if (override.useNormalDemoFeed && m <= NORMAL_FEED.length) {
      eqNormalMonthly = NORMAL_FEED[m - 1].equityMonthlyReturn;
    }

    // Savings & debt annual assumptions
    let savingsAnnualM = baseSavingsAnnual;
    let debtAnnualM = baseDebtAnnual;
    let inflationAnnualM = baseInflationAnnual;
    let incomeMult = 1;
    let contribMult = 1;
    let eqPathOverride: number | null = null;
    let eqShockMultiplier = 1;

    for (const ev of activeEvents) {
      if (ev.eventType === 'equity_path_override') {
        eqPathOverride = ev.value;
      } else if (ev.eventType === 'equity_return_shock') {
        eqShockMultiplier *= ev.value;
      } else if (ev.eventType === 'goal_inflation_schedule_override') {
        inflationAnnualM = ev.value;
        hasInflationOverride = true;
      } else if (ev.eventType === 'return_assumption_delta') {
        if (ev.metric === 'annual_savings_return_delta') {
          savingsAnnualM = Math.max(0, baseSavingsAnnual + ev.value);
        } else if (ev.metric === 'annual_debt_return_delta') {
          debtAnnualM = Math.max(0, baseDebtAnnual + ev.value);
        }
      } else if (ev.eventType === 'income_multiplier') {
        incomeMult *= ev.value;
      } else if (ev.eventType === 'contribution_pause') {
        contribMult *= ev.value;
      }
    }

    const rS = annualToMonthlyRate(savingsAnnualM);
    const rD = annualToMonthlyRate(debtAnnualM);
    // Apply multiplier onto normal monthly equity growth factor: (1 + r_normal) * multiplier - 1
    const rE =
      eqPathOverride !== null
        ? (1 + eqPathOverride) * eqShockMultiplier - 1
        : (1 + eqNormalMonthly) * eqShockMultiplier - 1;

    // Income & contribution ceiling strictly enforced: Ca_m = min(Cmax, max(0, I_m - E))
    let monthContribution = baselineContribution;
    if (incomeMult !== 1) {
      const monthIncome = baseIncome * incomeMult;
      const monthSurplus = monthIncome - essentialExpenses;
      const monthAffordable = Math.min(declaredMax, Math.max(0, monthSurplus));
      // Income raise never auto-forces above declaredMax or above user's baseline unless user overrode contribution
      if (incomeMult < 1) {
        monthContribution = Math.min(monthContribution, monthAffordable);
      } else if (override.monthlyContributionOverride === undefined) {
        // S06 income increase may lift a previously surplus-capped contribution up to declaredMax only
        monthContribution = Math.min(declaredMax, Math.max(baselineContribution, monthAffordable));
      }
    }
    monthContribution = monthContribution * contribMult;

    if (monthContribution === 0 && baselineContribution > 0) {
      missedContributionMonths.push(m);
    }

    // Drifting sleeves grow independently; new month-end contributions use ORIGINAL target weights
    sBal = sBal * (1 + rS) + monthContribution * allocation.savingsWeight;
    dBal = dBal * (1 + rD) + monthContribution * allocation.debtWeight;
    eBal = eBal * (1 + rE) + monthContribution * allocation.equityWeight;

    // Piecewise annual inflation target compounding
    runningTarget = runningTarget * Math.pow(1 + inflationAnnualM, 1 / 12);

    series.push({
      month: m,
      savingsBalance: sBal,
      debtBalance: dBal,
      equityBalance: eBal,
      totalBalance: sBal + dBal + eBal,
      contributionMade: monthContribution,
      targetToDate: runningTarget,
      equityMonthlyReturnUsed: rE,
      annualInflationUsed: inflationAnnualM,
      savingsAnnualUsed: savingsAnnualM,
      debtAnnualUsed: debtAnnualM,
    });
  }

  const scenarioTarget = runningTarget;
  const scenarioCorpusEnd = sBal + dBal + eBal;
  const scenarioShortfall = Math.max(0, scenarioTarget - scenarioCorpusEnd);
  const deltaCorpus = scenarioCorpusEnd - baselineCorpusEnd;
  const deltaShortfall = scenarioShortfall - baselineShortfall;
  const fundedRatioPct = scenarioTarget > 0 ? (scenarioCorpusEnd / scenarioTarget) * 100 : 100;

  if (override.useNormalDemoFeed) {
    notes.push(
      'Normal_Feed is a separate synthetic demonstration path (5.50% annualised over 24 ticks), not the 10% expected equity return assumption.',
    );
  }
  if (allocation.equityPct === 0 && scenario && scenario.scope.toLowerCase().includes('equity')) {
    notes.push('Your active equity allocation is 0%, so equity-only shocks have zero direct impact.');
  }
  if (missedContributionMonths.length > 0) {
    notes.push(
      `No contribution made in month(s) ${missedContributionMonths.join(', ')}. Emergency savings were not withdrawn.`,
    );
  }
  notes.push(
    'Drifting sleeves are modelled without automatic rebalancing; new month-end contributions follow your original target weights.',
  );

  // Evaluate feasibility status under baseline and under scenario
  const makeSummary = (fv: number, tgt: number) => ({
    strategyType: baseline.strategyType,
    label: baseline.strategyType === 'risk_minimisation' ? 'Risk Minimisation' : 'Goal Achievement',
    description: '',
    allocation,
    monthlyContributionUsed: baselineContribution,
    requiredMonthlyContribution: 0,
    projectedCorpus: fv,
    targetAmount: tgt,
    fundingShortfall: Math.max(0, tgt - fv),
    fundingSurplus: Math.max(0, fv - tgt),
    fundedRatioPct: tgt > 0 ? (fv / tgt) * 100 : 100,
    meetsThreshold: tgt > 0 ? fv / tgt >= 0.95 : true,
    riskScore: allocation.portfolioRiskScore,
    assumptionsSummary: [],
    monthlySeries: series,
  });

  const baselineFeas = evaluateFeasibilityStatus({
    selectedStrategy: makeSummary(baselineCorpusEnd, baselineTarget),
    strategyTypeEvaluated: baseline.strategyType,
    currentCorpus: startCorpus,
    contributionUsed: baseline.monthlyContribution,
    affordableContribution: Math.min(declaredMax, Math.max(0, baseIncome - essentialExpenses)),
    goalCostPV,
    durationMonths,
    inflationAnnual: baseInflationAnnual,
    savingsAnnual: baseSavingsAnnual,
    debtAnnual: baseDebtAnnual,
    equityAnnual: baseEquityAnnual,
    permittedRisk,
    goalAchievementAtCurrent: makeSummary(baselineCorpusEnd, baselineTarget),
  }).status;

  // Scenario feasibility classification: Achievable if scenarioCorpusEnd >= scenarioTarget; otherwise check if status worsened vs permitted adjustments
  let scenarioFeasibility: FeasibilityStatus = 'Achievable';
  if (scenarioCorpusEnd < scenarioTarget - 1e-6) {
    const check = evaluateFeasibilityStatus({
      selectedStrategy: makeSummary(scenarioCorpusEnd, scenarioTarget),
      strategyTypeEvaluated: baseline.strategyType,
      currentCorpus: startCorpus,
      contributionUsed: baselineContribution,
      affordableContribution: Math.min(declaredMax, Math.max(0, baseIncome - essentialExpenses)),
      goalCostPV,
      durationMonths,
      inflationAnnual: hasInflationOverride
        ? Math.pow(scenarioTarget / goalCostPV, 12 / durationMonths) - 1
        : baseInflationAnnual,
      savingsAnnual: baseSavingsAnnual,
      debtAnnual: baseDebtAnnual,
      equityAnnual: baseEquityAnnual,
      permittedRisk,
      goalAchievementAtCurrent: makeSummary(scenarioCorpusEnd, scenarioTarget),
    });
    scenarioFeasibility = check.status;
  }

  return {
    result: {
      id: `${override.scenarioId}-${durationMonths}-${Math.round(baselineContribution)}-${override.useNormalDemoFeed ? 'nf' : 'base'}-${allocation.id}`,
      label: scenario ? `${scenario.id}: ${scenario.name}` : 'Custom what-if scenario',
      scenarioDefinition: scenario ?? null,
      isSynthetic: true,
      sourceLabel: override.useNormalDemoFeed
        ? 'Synthetic Normal_Feed demo path'
        : 'Simulated scenario (illustrative, not live market data)',
      useNormalDemoFeed: Boolean(override.useNormalDemoFeed),
      durationMonths,
      allocationUsed: allocation,
      baselineTarget,
      scenarioTarget,
      baselineCorpusEnd,
      scenarioCorpusEnd,
      baselineShortfall,
      scenarioShortfall,
      deltaCorpus,
      deltaShortfall,
      fundedRatioPct,
      baselineFeasibility: baselineFeas,
      scenarioFeasibility,
      monthlySeries: series,
      notes,
      contributionOverrideUsed: override.monthlyContributionOverride ?? null,
      missedContributionMonths,
      effectiveInflationNote: hasInflationOverride
        ? '10% in months 1–12, 5% in months 13–24, baseline 5% thereafter.'
        : `${(baseInflationAnnual * 100).toFixed(1)}% p.a. baseline`,
    },
    error: null,
  };
}
