import { selectStrategies } from './allocationEngine';
import { ENGINE_CONFIG, type AllowedDuration } from './config';
import { computeGoalTarget, runFinancialEngine } from './financialEngine';
import type {
  BaselinePlanVersion,
  CanonicalInputs,
  FeasibilityStatus,
  PendingRevision,
  PositiveUpdateBanner,
  ReassessmentEvent,
  ScenarioResult,
  StrategyResult,
} from './types';

const FEASIBILITY_RANK: Record<FeasibilityStatus, number> = {
  'Currently unfeasible': 0,
  'Needs adjustment': 1,
  Achievable: 2,
};

/**
 * Evaluates a scenario or manual balance update against the active baseline.
 * Rules:
 * - Upside rallies NEVER trigger Screen 9 risk alerts.
 * - If an upside event improves feasibility status (or moves from short to Achievable),
 *   emit a non-blocking positive update banner inside Screen 8.
 * - Trigger Screen 9 when:
 *   1. Feasibility status worsens/changes adversely, OR
 *   2. Active plan newly falls short of target, OR
 *   3. Already below target AND shortfall increases by >= configurable threshold (default 5% of G_updated).
 */
export function evaluatePlanMonitoring(params: {
  scenario: ScenarioResult;
  baseline: BaselinePlanVersion;
  source: 'simulated' | 'manual_update';
  existingEvents: ReassessmentEvent[];
}): {
  adverseEvent: ReassessmentEvent | null;
  positiveUpdate: PositiveUpdateBanner | null;
} {
  const { scenario, baseline, source, existingEvents } = params;
  const isUpsideScenario = Boolean(scenario.scenarioDefinition?.isUpside);

  const baselineRank = FEASIBILITY_RANK[scenario.baselineFeasibility];
  const updatedRank = FEASIBILITY_RANK[scenario.scenarioFeasibility];
  const statusImproved = updatedRank > baselineRank;
  const statusWorsened = updatedRank < baselineRank;

  const newlyFallsShort =
    scenario.baselineCorpusEnd >= scenario.baselineTarget - 1e-6 &&
    scenario.scenarioCorpusEnd < scenario.scenarioTarget - 1e-6;

  const alreadyShort = scenario.baselineShortfall > 1e-6;
  const shortfallIncrease = Math.max(0, scenario.scenarioShortfall - scenario.baselineShortfall);
  const materialityThresholdAmount =
    ENGINE_CONFIG.shortfallMaterialityThreshold * scenario.scenarioTarget;
  const materialShortfallIncrease =
    alreadyShort && shortfallIncrease >= materialityThresholdAmount - 1e-6;

  // Upside positive update (inside Screen 8 banner only — NEVER Screen 9)
  if ((isUpsideScenario || scenario.deltaCorpus > 0) && statusImproved) {
    return {
      adverseEvent: null,
      positiveUpdate: {
        id: `pos-${scenario.id}-${Date.now()}`,
        title: `Positive update — ${scenario.label}`,
        description: `Under this ${source === 'simulated' ? 'simulated' : 'updated'} outcome, your feasibility improved from ${scenario.baselineFeasibility} to ${scenario.scenarioFeasibility}. Your active plan has not been changed automatically.`,
        previousFeasibility: scenario.baselineFeasibility,
        newFeasibility: scenario.scenarioFeasibility,
        deltaCorpus: scenario.deltaCorpus,
        newFundedRatioPct: scenario.fundedRatioPct,
        scenarioId: scenario.scenarioDefinition?.id ?? null,
        createdAt: new Date().toISOString(),
        dismissed: false,
      },
    };
  }

  // Upside rallies NEVER trigger risk alerts
  if (isUpsideScenario) {
    return { adverseEvent: null, positiveUpdate: null };
  }

  const triggerReasons: string[] = [];
  if (statusWorsened) {
    triggerReasons.push(
      `Feasibility changed from ${scenario.baselineFeasibility} to ${scenario.scenarioFeasibility}.`,
    );
  }
  if (newlyFallsShort) {
    triggerReasons.push('Projected goal value now falls below the inflation-adjusted target.');
  }
  if (materialShortfallIncrease) {
    triggerReasons.push(
      `Shortfall increased by at least ${(ENGINE_CONFIG.shortfallMaterialityThreshold * 100).toFixed(0)}% of the goal target (₹${Math.round(materialityThresholdAmount).toLocaleString('en-IN')}).`,
    );
  }

  if (triggerReasons.length === 0) {
    return { adverseEvent: null, positiveUpdate: null };
  }

  const dedupeKey = `${source}:${scenario.id}:v${baseline.version}`;
  const alreadyPendingOrAck = existingEvents.some(
    (e) => e.dedupeKey === dedupeKey && (e.status === 'pending' || e.status === 'dismissed'),
  );
  if (alreadyPendingOrAck) {
    return { adverseEvent: null, positiveUpdate: null };
  }

  const event: ReassessmentEvent = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    dedupeKey,
    title: scenario.scenarioDefinition
      ? `${scenario.scenarioDefinition.name} impacts your plan`
      : 'Updated balance impacts your plan',
    description: scenario.scenarioDefinition
      ? scenario.scenarioDefinition.description
      : 'Your manually updated goal balance materially changes your projected outcome.',
    whyItMatters: triggerReasons.join(' '),
    source,
    scenarioId: scenario.scenarioDefinition?.id ?? null,
    createdAt: new Date().toISOString(),
    baselineFeasibility: scenario.baselineFeasibility,
    updatedFeasibility: scenario.scenarioFeasibility,
    baselineTarget: scenario.baselineTarget,
    updatedTarget: scenario.scenarioTarget,
    baselineCorpus: scenario.baselineCorpusEnd,
    updatedCorpus: scenario.scenarioCorpusEnd,
    baselineShortfall: scenario.baselineShortfall,
    updatedShortfall: scenario.scenarioShortfall,
    shortfallIncrease,
    materialityThresholdAmount,
    triggerReasons,
    status: 'pending',
    scenarioSnapshot: scenario,
  };

  return { adverseEvent: event, positiveUpdate: null };
}

/**
 * Builds Screen 10 PendingRevision proposing an eligible engine adjustment
 * strictly respecting permitted risk and Ca = min(Cmax, max(0, I - E)).
 */
export function buildPendingRevision(params: {
  event: ReassessmentEvent;
  baseline: BaselinePlanVersion;
  inputs: CanonicalInputs;
}): PendingRevision {
  const { event, baseline, inputs } = params;
  const eng = runFinancialEngine(inputs);
  const permittedRisk = eng.risk.permittedRiskScore ?? 0;
  const goalCostPV = inputs.goal.currentCost ?? 0;
  const affordable = eng.affordableContribution;

  const postEventNoChange: StrategyResult = {
    strategyType: baseline.strategyType,
    label: 'Keep existing plan',
    description: 'Retains your current allocation and contribution under the updated event outcome.',
    allocation: baseline.allocation,
    monthlyContributionUsed: baseline.monthlyContribution,
    requiredMonthlyContribution: 0,
    projectedCorpus: event.updatedCorpus,
    targetAmount: event.updatedTarget,
    fundingShortfall: event.updatedShortfall,
    fundingSurplus: Math.max(0, event.updatedCorpus - event.updatedTarget),
    fundedRatioPct:
      event.updatedTarget > 0 ? (event.updatedCorpus / event.updatedTarget) * 100 : 100,
    meetsThreshold:
      event.updatedTarget > 0
        ? event.updatedCorpus / event.updatedTarget >= ENGINE_CONFIG.riskMinFundedRatioThreshold
        : true,
    riskScore: baseline.allocation.portfolioRiskScore,
    assumptionsSummary: [
      event.source === 'simulated'
        ? 'Based on simulated scenario outcome (not live market data).'
        : 'Based on manually updated goal balance.',
    ],
    monthlySeries: event.scenarioSnapshot?.monthlySeries ?? [],
  };

  // Candidate adjustments (strictly within permittedRisk and Ca ceiling)
  const alternativeOptions: StrategyResult[] = [];
  let proposedOption: StrategyResult | null = null;
  let proposedLabel = 'No feasible adjustment within current limits';
  let proposedRationale =
    'Your current risk limit, allowed timelines (up to 36 months), and declared affordable contribution limit cannot fully close the new shortfall. You can review alternatives below or adjust your inputs.';
  let proposedDurationMonths: AllowedDuration = baseline.durationMonths;
  let proposedMonthlyContribution = baseline.monthlyContribution;

  // 1) Try increasing contribution up to Ca (if below Ca)
  if (affordable > baseline.monthlyContribution + 1e-6) {
    const gaBoost = selectStrategies({
      permittedRisk,
      currentCorpus: baseline.currentGoalCorpus,
      monthlyContribution: affordable,
      goalTarget: event.updatedTarget,
      goalCostPV,
      durationMonths: baseline.durationMonths,
      inflationAnnual: inputs.inflationAnnual,
      savingsAnnual: inputs.savingsAnnualReturn,
      debtAnnual: inputs.debtAnnualReturn,
      equityAnnual: inputs.equityAnnualReturn,
    }).goalAchievement;
    alternativeOptions.push({
      ...gaBoost,
      label: `Raise contribution to ₹${Math.round(affordable).toLocaleString('en-IN')}/mo`,
      description: 'Uses your declared affordable contribution limit with Goal Achievement.',
    });
    if (!proposedOption && gaBoost.projectedCorpus >= event.updatedTarget - 1e-6) {
      proposedOption = alternativeOptions[alternativeOptions.length - 1];
      proposedLabel = proposedOption.label;
      proposedRationale =
        'Increasing your monthly contribution within your affordable limit closes the updated shortfall while staying within your permitted risk.';
      proposedMonthlyContribution = affordable;
    }
  }

  // 2) Try switching to Goal Achievement if currently on Risk Minimisation
  if (baseline.strategyType !== 'goal_achievement') {
    const gaSwitch = selectStrategies({
      permittedRisk,
      currentCorpus: baseline.currentGoalCorpus,
      monthlyContribution: baseline.monthlyContribution,
      goalTarget: event.updatedTarget,
      goalCostPV,
      durationMonths: baseline.durationMonths,
      inflationAnnual: inputs.inflationAnnual,
      savingsAnnual: inputs.savingsAnnualReturn,
      debtAnnual: inputs.debtAnnualReturn,
      equityAnnual: inputs.equityAnnualReturn,
    }).goalAchievement;
    alternativeOptions.push({
      ...gaSwitch,
      label: 'Switch to Goal Achievement',
      description: `${gaSwitch.allocation.savingsPct}%/${gaSwitch.allocation.debtPct}%/${gaSwitch.allocation.equityPct}% within your permitted risk.`,
    });
    if (!proposedOption && gaSwitch.projectedCorpus >= event.updatedTarget - 1e-6) {
      proposedOption = alternativeOptions[alternativeOptions.length - 1];
      proposedLabel = proposedOption.label;
      proposedRationale =
        'Switching from Risk Minimisation to Goal Achievement stays within your permitted risk limit and closes the gap.';
    }
  }

  // 3) Try extending duration up to 36m preset
  const longer = ENGINE_CONFIG.allowedDurations.filter((d) => d > baseline.durationMonths);
  for (const newDur of longer) {
    const durCap =
      newDur <= 12
        ? ENGINE_CONFIG.durationRiskLimit.short
        : newDur <= 24
          ? ENGINE_CONFIG.durationRiskLimit.medium
          : ENGINE_CONFIG.durationRiskLimit.long;
    const newTarget =
      event.scenarioId === 'S03' || event.scenarioId === 'M16'
        ? computeGoalTarget(goalCostPV, 0.1, 12) *
          Math.pow(1 + inputs.inflationAnnual, (newDur - 12) / 12)
        : computeGoalTarget(goalCostPV, inputs.inflationAnnual, newDur);
    const gaDur = selectStrategies({
      permittedRisk: Math.min(permittedRisk, durCap),
      currentCorpus: baseline.currentGoalCorpus,
      monthlyContribution: baseline.monthlyContribution,
      goalTarget: newTarget,
      goalCostPV,
      durationMonths: newDur,
      inflationAnnual: inputs.inflationAnnual,
      savingsAnnual: inputs.savingsAnnualReturn,
      debtAnnual: inputs.debtAnnualReturn,
      equityAnnual: inputs.equityAnnualReturn,
    }).goalAchievement;
    const opt: StrategyResult = {
      ...gaDur,
      label: `Extend timeline to ${newDur} months`,
      description: `Re-targets ₹${Math.round(newTarget).toLocaleString('en-IN')} at ${newDur} months with ${gaDur.allocation.savingsPct}%/${gaDur.allocation.debtPct}%/${gaDur.allocation.equityPct}%.`,
    };
    alternativeOptions.push(opt);
    if (!proposedOption && gaDur.projectedCorpus >= newTarget - 1e-6) {
      proposedOption = opt;
      proposedLabel = opt.label;
      proposedRationale = `Extending your timeline to ${newDur} months gives your contributions and returns extra time to close the shortfall.`;
      proposedDurationMonths = newDur;
    }
  }

  // Fallback: pick best alternative by highest funded ratio if none fully closes gap
  if (!proposedOption && alternativeOptions.length > 0) {
    const best = [...alternativeOptions].sort((a, b) => b.fundedRatioPct - a.fundedRatioPct)[0];
    proposedOption = best;
    proposedLabel = best.label;
    proposedRationale =
      'No permitted adjustment fully closes the shortfall within your current risk and contribution limits. This option reduces the remaining gap the most.';
  }

  return {
    eventId: event.id,
    event,
    originalBaseline: baseline,
    postEventNoChange,
    proposedOption,
    proposedLabel,
    proposedRationale,
    proposedDurationMonths,
    proposedMonthlyContribution,
    alternativeOptions,
  };
}
