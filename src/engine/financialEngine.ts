import {
  annualToMonthlyRate,
  buildAllocationMix,
  evaluateMixAsStrategy,
  selectStrategies,
} from './allocationEngine';
import { ENGINE_CONFIG, type AllowedDuration } from './config';
import type {
  CanonicalInputs,
  EmergencyReserveResult,
  FeasibilityResult,
  FeasibilityStatus,
  PermittedAdjustment,
  RiskAssessment,
  StrategyResult,
  StrategyType,
} from './types';

/** Exact PRD inflation-adjusted goal target — NO safety buffer */
export function computeGoalTarget(
  currentCost: number,
  inflationAnnual: number,
  durationMonths: number,
): number {
  return currentCost * Math.pow(1 + inflationAnnual, durationMonths / 12);
}

/**
 * Compute emergency reserve details strictly excluding emergency savings from goal corpus.
 * Zero essential expenses flags REVIEW_REQUIRED and never assigns an automatic 100 score.
 */
export function computeEmergencyReserve(
  essentialExpenses: number | null,
  currentEmergencySavings: number | null,
  incomeStability: CanonicalInputs['profile']['incomeStability'],
  confirmedZeroExpenses: boolean,
): EmergencyReserveResult {
  if (!incomeStability || essentialExpenses === null || currentEmergencySavings === null) {
    return {
      requiredMonths: incomeStability
        ? ENGINE_CONFIG.emergencyReserveMonths[incomeStability]
        : null,
      requiredReserve: null,
      currentReserve: currentEmergencySavings,
      shortfall: null,
      statusFlag: 'PENDING',
      message: 'Complete essential expenses, emergency savings, and income stability to calculate your reserve.',
    };
  }

  const requiredMonths = ENGINE_CONFIG.emergencyReserveMonths[incomeStability];
  const requiredReserve = essentialExpenses * requiredMonths;

  if (essentialExpenses === 0) {
    return {
      requiredMonths,
      requiredReserve: 0,
      currentReserve: currentEmergencySavings,
      shortfall: 0,
      statusFlag: 'REVIEW_REQUIRED',
      message: confirmedZeroExpenses
        ? 'Zero essential expenses confirmed. Emergency-fund check is skipped with REVIEW_REQUIRED retained; no automatic emergency score is assigned.'
        : 'Essential expenses are ₹0 (REVIEW_REQUIRED). Please correct your essential expenses or explicitly confirm zero essential expenses before continuing.',
    };
  }

  const shortfall = Math.max(0, requiredReserve - currentEmergencySavings);
  return {
    requiredMonths,
    requiredReserve,
    currentReserve: currentEmergencySavings,
    shortfall,
    statusFlag: shortfall > 0 ? 'SHORTFALL' : 'OK',
    message:
      shortfall > 0
        ? 'Your emergency savings are below the recommended protected reserve. This money stays excluded from your goal corpus.'
        : 'Your protected emergency reserve meets the target coverage for your income stability.',
  };
}

/** Compute strict risk scoring matching financial_engine__Core_Engine */
export function computeRiskAssessment(params: {
  income: number | null;
  essentialExpenses: number | null;
  currentEmergencySavings: number | null;
  incomeStability: CanonicalInputs['profile']['incomeStability'];
  riskPreference: CanonicalInputs['risk']['riskPreference'];
  durationMonths: AllowedDuration | null;
  confirmedZeroExpenses: boolean;
}): RiskAssessment {
  const notes: string[] = [];
  const { income, essentialExpenses, currentEmergencySavings, incomeStability, riskPreference, durationMonths, confirmedZeroExpenses } = params;

  const durationRiskLimit =
    durationMonths === null
      ? null
      : durationMonths <= 12
        ? ENGINE_CONFIG.durationRiskLimit.short
        : durationMonths <= 24
          ? ENGINE_CONFIG.durationRiskLimit.medium
          : ENGINE_CONFIG.durationRiskLimit.long;

  const riskToleranceScore = riskPreference
    ? ENGINE_CONFIG.riskPreferenceScore[riskPreference]
    : null;

  const incomeStabilityScore = incomeStability
    ? ENGINE_CONFIG.incomeStabilityScore[incomeStability]
    : null;

  // Zero income: no risk score or allocation
  if (income === 0) {
    notes.push(ENGINE_CONFIG.zeroIncomePausedMessage);
    return {
      incomeStabilityScore,
      emergencyAdequacyScore: null,
      emergencyFundFlag: 'PENDING',
      monthlySurplusScore: null,
      riskCapacityScore: null,
      riskToleranceScore,
      durationRiskLimit,
      permittedRiskScore: null,
      riskLimitSource: 'UNASSESSED',
      notes,
    };
  }

  const surplus =
    income !== null && essentialExpenses !== null ? income - essentialExpenses : null;

  let monthlySurplusScore: number | null = null;
  if (surplus !== null && income !== null && income > 0) {
    const ratio = surplus / income;
    if (ratio >= 0.3) monthlySurplusScore = 100;
    else if (ratio >= 0.2) monthlySurplusScore = 80;
    else if (ratio >= 0.1) monthlySurplusScore = 60;
    else if (ratio > 0) monthlySurplusScore = 30;
    else monthlySurplusScore = 0;
  }

  // Zero essential expenses: REVIEW_REQUIRED — never assign automatic 100 or fabricated risk capacity score
  if (essentialExpenses === 0) {
    notes.push(
      confirmedZeroExpenses
        ? 'Emergency fund component skipped (REVIEW_REQUIRED). No automatic emergency-fund or composite risk-capacity score was assigned.'
        : 'Essential expenses are ₹0 (REVIEW_REQUIRED). Strategy generation is paused until corrected or confirmed.',
    );

    if (!confirmedZeroExpenses) {
      return {
        incomeStabilityScore,
        emergencyAdequacyScore: null,
        emergencyFundFlag: 'REVIEW_REQUIRED',
        monthlySurplusScore,
        riskCapacityScore: null,
        riskToleranceScore,
        durationRiskLimit,
        permittedRiskScore: null,
        riskLimitSource: 'UNASSESSED',
        notes,
      };
    }

    // Confirmed zero expenses: skip EF component without assigning an automatic risk score
    const permittedRiskScore =
      riskToleranceScore !== null && durationRiskLimit !== null
        ? Math.min(riskToleranceScore, durationRiskLimit)
        : null;

    return {
      incomeStabilityScore,
      emergencyAdequacyScore: null,
      emergencyFundFlag: 'REVIEW_REQUIRED',
      monthlySurplusScore,
      riskCapacityScore: null,
      riskToleranceScore,
      durationRiskLimit,
      permittedRiskScore,
      riskLimitSource:
        permittedRiskScore !== null ? 'TOLERANCE_AND_DURATION_ONLY_REVIEW_REQUIRED' : 'UNASSESSED',
      notes,
    };
  }

  // Normal non-zero essential expenses path
  let emergencyAdequacyScore: number | null = null;
  let emergencyFundFlag: 'OK' | 'REVIEW_REQUIRED' | 'PENDING' = 'PENDING';
  if (
    essentialExpenses !== null &&
    essentialExpenses > 0 &&
    currentEmergencySavings !== null &&
    incomeStability !== null
  ) {
    const reqMonths = ENGINE_CONFIG.emergencyReserveMonths[incomeStability];
    const reqReserve = essentialExpenses * reqMonths;
    const funded = currentEmergencySavings / reqReserve;
    emergencyFundFlag = 'OK';
    if (funded >= 1) emergencyAdequacyScore = 100;
    else if (funded >= 0.75) emergencyAdequacyScore = 70;
    else if (funded >= 0.5) emergencyAdequacyScore = 40;
    else emergencyAdequacyScore = 10;
  }

  const riskCapacityScore =
    incomeStabilityScore !== null &&
    emergencyAdequacyScore !== null &&
    monthlySurplusScore !== null
      ? ENGINE_CONFIG.riskCapacityWeights.incomeStability * incomeStabilityScore +
        ENGINE_CONFIG.riskCapacityWeights.emergencyFund * emergencyAdequacyScore +
        ENGINE_CONFIG.riskCapacityWeights.monthlySurplus * monthlySurplusScore
      : null;

  const permittedRiskScore =
    riskCapacityScore !== null && riskToleranceScore !== null && durationRiskLimit !== null
      ? Math.min(riskCapacityScore, riskToleranceScore, durationRiskLimit)
      : null;

  return {
    incomeStabilityScore,
    emergencyAdequacyScore,
    emergencyFundFlag,
    monthlySurplusScore,
    riskCapacityScore,
    riskToleranceScore,
    durationRiskLimit,
    permittedRiskScore,
    riskLimitSource: permittedRiskScore !== null ? 'MIN_OF_ALL_THREE' : 'UNASSESSED',
    notes,
  };
}

/**
 * Evaluate exact 3-tier feasibility status:
 * - Achievable: selected strategy & contribution plan reach target within selected duration.
 * - Needs adjustment: falls short, BUT at least one permitted adjustment closes the gap:
 *   1. Extending duration to a longer allowed preset (up to 36 months)
 *   2. Switching to Goal Achievement (within permitted risk)
 *   3. Increasing contribution strictly within Ca = min(Cmax, max(0, I - E))
 * - Currently unfeasible: none of these permitted adjustments closes the gap.
 */
export function evaluateFeasibilityStatus(params: {
  selectedStrategy: StrategyResult;
  strategyTypeEvaluated: StrategyType;
  currentCorpus: number;
  contributionUsed: number;
  affordableContribution: number; // strictly Ca = min(Cmax, max(0, I - E))
  goalCostPV: number;
  durationMonths: AllowedDuration;
  inflationAnnual: number;
  savingsAnnual: number;
  debtAnnual: number;
  equityAnnual: number;
  permittedRisk: number;
  goalAchievementAtCurrent: StrategyResult;
}): {
  status: FeasibilityStatus;
  reason: string;
  adjustments: PermittedAdjustment[];
} {
  const {
    selectedStrategy,
    strategyTypeEvaluated,
    currentCorpus,
    contributionUsed,
    affordableContribution,
    goalCostPV,
    durationMonths,
    inflationAnnual,
    savingsAnnual,
    debtAnnual,
    equityAnnual,
    permittedRisk,
    goalAchievementAtCurrent,
  } = params;

  const targetNow = selectedStrategy.targetAmount;
  const adjustments: PermittedAdjustment[] = [];

  if (selectedStrategy.projectedCorpus >= targetNow - 1e-6) {
    return {
      status: 'Achievable',
      reason: `Using ${selectedStrategy.label} with your current monthly contribution, projected corpus reaches the inflation-adjusted target within ${durationMonths} months.`,
      adjustments: [],
    };
  }

  // Permitted adjustment 1: Extending duration to a longer allowed preset (up to 36 months)
  const longerDurations = ENGINE_CONFIG.allowedDurations.filter((d) => d > durationMonths);
  for (const newDur of longerDurations) {
    const newTarget = computeGoalTarget(goalCostPV, inflationAnnual, newDur);
    const { goalAchievement } = selectStrategies({
      permittedRisk: Math.min(
        permittedRisk,
        newDur <= 12
          ? ENGINE_CONFIG.durationRiskLimit.short
          : newDur <= 24
            ? ENGINE_CONFIG.durationRiskLimit.medium
            : ENGINE_CONFIG.durationRiskLimit.long,
      ),
      currentCorpus,
      monthlyContribution: contributionUsed,
      goalTarget: newTarget,
      goalCostPV,
      durationMonths: newDur,
      inflationAnnual,
      savingsAnnual,
      debtAnnual,
      equityAnnual,
    });
    if (goalAchievement.projectedCorpus >= newTarget - 1e-6) {
      adjustments.push({
        type: 'extend_duration',
        title: `Extend timeline to ${newDur} months`,
        detail: `Keeping your monthly contribution at ${Math.round(contributionUsed).toLocaleString('en-IN')} for ${newDur} months reaches the adjusted target of ₹${Math.round(newTarget).toLocaleString('en-IN')}.`,
        closesGap: true,
        newDurationMonths: newDur,
        newMonthlyContribution: contributionUsed,
        newStrategy: 'goal_achievement',
        resultingProjectedCorpus: goalAchievement.projectedCorpus,
        resultingFundedRatioPct: goalAchievement.fundedRatioPct,
      });
      break;
    }
  }

  // Permitted adjustment 2: Switch to Goal Achievement (within permitted risk)
  if (strategyTypeEvaluated !== 'goal_achievement') {
    if (goalAchievementAtCurrent.projectedCorpus >= targetNow - 1e-6) {
      adjustments.push({
        type: 'switch_to_goal_achievement',
        title: 'Switch to Goal Achievement strategy',
        detail: `Moving to Goal Achievement (${goalAchievementAtCurrent.allocation.savingsPct}%/${goalAchievementAtCurrent.allocation.debtPct}%/${goalAchievementAtCurrent.allocation.equityPct}%) within your permitted risk limit closes the gap.`,
        closesGap: true,
        newStrategy: 'goal_achievement',
        resultingProjectedCorpus: goalAchievementAtCurrent.projectedCorpus,
        resultingFundedRatioPct: goalAchievementAtCurrent.fundedRatioPct,
      });
    }
  }

  // Permitted adjustment 3: Increase contribution STRICTLY up to Ca = min(Cmax, max(0, I - E))
  if (affordableContribution > contributionUsed + 1e-6) {
    const { goalAchievement: gaAtCa } = selectStrategies({
      permittedRisk,
      currentCorpus,
      monthlyContribution: affordableContribution,
      goalTarget: targetNow,
      goalCostPV,
      durationMonths,
      inflationAnnual,
      savingsAnnual,
      debtAnnual,
      equityAnnual,
    });
    if (gaAtCa.projectedCorpus >= targetNow - 1e-6) {
      adjustments.push({
        type: 'increase_contribution',
        title: `Increase monthly contribution within your affordable limit`,
        detail: `Raising your contribution up to your affordable limit (₹${Math.round(affordableContribution).toLocaleString('en-IN')}/month) closes the gap within ${durationMonths} months.`,
        closesGap: true,
        newMonthlyContribution: affordableContribution,
        newStrategy: 'goal_achievement',
        resultingProjectedCorpus: gaAtCa.projectedCorpus,
        resultingFundedRatioPct: gaAtCa.fundedRatioPct,
      });
    }
  }

  if (adjustments.some((a) => a.closesGap)) {
    return {
      status: 'Needs adjustment',
      reason:
        'Your current plan falls short of the target, but at least one permitted adjustment within your risk and affordable contribution limits can close the gap.',
      adjustments,
    };
  }

  return {
    status: 'Currently unfeasible',
    reason:
      'Your goal cannot be reached within your permitted risk limit, allowed timelines (up to 36 months), and declared affordable contribution limit. A higher monthly contribution above your current limit or a revised goal cost may be needed.',
    adjustments: [],
  };
}

/**
 * Full deterministic financial assessment used by Screen 4 → Screen 5 → Screen 6 → Screen 7.
 * Screen 5 evaluates initial feasibility using Goal Achievement, subject to permitted risk.
 */
export function runFinancialEngine(
  inputs: CanonicalInputs,
  options?: {
    strategyTypeToEvaluate?: StrategyType;
    monthlyContributionOverride?: number;
    corpusOverride?: number;
  },
): FeasibilityResult {
  const income = inputs.profile.monthlyIncome ?? 0;
  const essentialExpenses = inputs.finances.monthlyEssentialExpenses;
  const existingSavings = inputs.finances.existingGoalSavings ?? 0;
  const existingInvestments = inputs.finances.existingGoalInvestments ?? 0;
  const currentEmergencySavings = inputs.finances.currentEmergencySavings;
  const declaredMax = inputs.finances.declaredMaxContribution ?? 0;
  const goalCostPV = inputs.goal.currentCost ?? 0;
  const durationMonths = (inputs.goal.durationMonths ?? 24) as AllowedDuration;

  const currentGoalCorpus =
    options?.corpusOverride !== undefined
      ? options.corpusOverride
      : existingSavings + existingInvestments;

  const goalTarget = computeGoalTarget(goalCostPV, inputs.inflationAnnual, durationMonths);
  const monthlySurplus = essentialExpenses !== null ? income - essentialExpenses : null;
  // STRICT: Ca = min(Cmax, max(0, I - E))
  const affordableContribution =
    monthlySurplus !== null ? Math.min(declaredMax, Math.max(0, monthlySurplus)) : 0;

  const affordabilityStatus =
    monthlySurplus === null
      ? 'Pending expenses input'
      : monthlySurplus < 0
        ? 'No monthly surplus'
        : affordableContribution < declaredMax
          ? 'Capped by monthly surplus'
          : 'Within stated capacity';

  const emergencyReserve = computeEmergencyReserve(
    essentialExpenses,
    currentEmergencySavings,
    inputs.profile.incomeStability,
    inputs.finances.confirmedZeroExpenses,
  );

  const risk = computeRiskAssessment({
    income,
    essentialExpenses,
    currentEmergencySavings,
    incomeStability: inputs.profile.incomeStability,
    riskPreference: inputs.risk.riskPreference,
    durationMonths,
    confirmedZeroExpenses: inputs.finances.confirmedZeroExpenses,
  });

  const exceedsDeclaredLimitWarning =
    monthlySurplus !== null && declaredMax > Math.max(0, monthlySurplus);
  const zeroContributionWarning = affordableContribution === 0;

  // Pause 1: ₹0 monthly income
  if (income === 0) {
    return {
      paused: true,
      pauseReason: 'ZERO_INCOME',
      pauseMessage: ENGINE_CONFIG.zeroIncomePausedMessage,
      goalTarget,
      currentGoalCorpus,
      monthlySurplus,
      affordableContribution: 0,
      affordabilityStatus,
      emergencyReserve,
      risk,
      goalAchievementStrategy: null,
      riskMinimisationStrategy: null,
      referenceSavingsOnly: null,
      referenceDebtOnly: null,
      referenceEquityOnly: null,
      eligibleAlternatives: [],
      evaluatedStrategy: 'goal_achievement',
      feasibilityStatus: null,
      feasibilityReason: ENGINE_CONFIG.zeroIncomePausedMessage,
      permittedAdjustments: [],
      exceedsDeclaredLimitWarning,
      zeroContributionWarning: true,
    };
  }

  // Pause 2: ₹0 essential expenses NOT yet explicitly confirmed
  if (essentialExpenses === 0 && !inputs.finances.confirmedZeroExpenses) {
    return {
      paused: true,
      pauseReason: 'ZERO_EXPENSES_UNCONFIRMED',
      pauseMessage:
        'Essential expenses are ₹0 (REVIEW_REQUIRED). Please enter your essential expenses or explicitly confirm ₹0 essential expenses to continue.',
      goalTarget,
      currentGoalCorpus,
      monthlySurplus,
      affordableContribution,
      affordabilityStatus,
      emergencyReserve,
      risk,
      goalAchievementStrategy: null,
      riskMinimisationStrategy: null,
      referenceSavingsOnly: null,
      referenceDebtOnly: null,
      referenceEquityOnly: null,
      eligibleAlternatives: [],
      evaluatedStrategy: 'goal_achievement',
      feasibilityStatus: null,
      feasibilityReason:
        'Planning paused until zero essential expenses are corrected or explicitly confirmed.',
      permittedAdjustments: [],
      exceedsDeclaredLimitWarning,
      zeroContributionWarning,
    };
  }

  const permittedRisk = risk.permittedRiskScore ?? 0;
  const contributionUsed =
    options?.monthlyContributionOverride !== undefined
      ? options.monthlyContributionOverride
      : affordableContribution;

  const rates = {
    savingsAnnual: inputs.savingsAnnualReturn,
    debtAnnual: inputs.debtAnnualReturn,
    equityAnnual: inputs.equityAnnualReturn,
  };

  const { goalAchievement, riskMinimisation, alternatives } = selectStrategies({
    permittedRisk,
    currentCorpus: currentGoalCorpus,
    monthlyContribution: contributionUsed,
    goalTarget,
    goalCostPV,
    durationMonths,
    inflationAnnual: inputs.inflationAnnual,
    savingsAnnual: inputs.savingsAnnualReturn,
    debtAnnual: inputs.debtAnnualReturn,
    equityAnnual: inputs.equityAnnualReturn,
  });

  const referenceSavingsOnly = evaluateMixAsStrategy({
    mix: buildAllocationMix(100, 0, 0, rates),
    strategyType: 'custom_active_blend',
    label: 'Savings only (reference)',
    description: '100% Savings benchmark return',
    currentCorpus: currentGoalCorpus,
    monthlyContribution: contributionUsed,
    goalTarget,
    goalCostPV,
    durationMonths,
    inflationAnnual: inputs.inflationAnnual,
    savingsAnnual: inputs.savingsAnnualReturn,
    debtAnnual: inputs.debtAnnualReturn,
    equityAnnual: inputs.equityAnnualReturn,
  });

  const referenceDebtOnly = evaluateMixAsStrategy({
    mix: buildAllocationMix(0, 100, 0, rates),
    strategyType: 'custom_active_blend',
    label: 'Debt only (reference)',
    description: '100% Debt benchmark return',
    currentCorpus: currentGoalCorpus,
    monthlyContribution: contributionUsed,
    goalTarget,
    goalCostPV,
    durationMonths,
    inflationAnnual: inputs.inflationAnnual,
    savingsAnnual: inputs.savingsAnnualReturn,
    debtAnnual: inputs.debtAnnualReturn,
    equityAnnual: inputs.equityAnnualReturn,
  });

  const referenceEquityOnly = evaluateMixAsStrategy({
    mix: buildAllocationMix(0, 0, 100, rates),
    strategyType: 'custom_active_blend',
    label: 'Equity only (reference)',
    description: '100% Equity benchmark return',
    currentCorpus: currentGoalCorpus,
    monthlyContribution: contributionUsed,
    goalTarget,
    goalCostPV,
    durationMonths,
    inflationAnnual: inputs.inflationAnnual,
    savingsAnnual: inputs.savingsAnnualReturn,
    debtAnnual: inputs.debtAnnualReturn,
    equityAnnual: inputs.equityAnnualReturn,
  });

  const evaluatedType: StrategyType = options?.strategyTypeToEvaluate ?? 'goal_achievement';
  const evaluatedStrategy =
    evaluatedType === 'risk_minimisation' ? riskMinimisation : goalAchievement;

  const feasibility = evaluateFeasibilityStatus({
    selectedStrategy: evaluatedStrategy,
    strategyTypeEvaluated: evaluatedType,
    currentCorpus: currentGoalCorpus,
    contributionUsed,
    affordableContribution,
    goalCostPV,
    durationMonths,
    inflationAnnual: inputs.inflationAnnual,
    savingsAnnual: inputs.savingsAnnualReturn,
    debtAnnual: inputs.debtAnnualReturn,
    equityAnnual: inputs.equityAnnualReturn,
    permittedRisk,
    goalAchievementAtCurrent: goalAchievement,
  });

  return {
    paused: false,
    pauseReason: null,
    pauseMessage: null,
    goalTarget,
    currentGoalCorpus,
    monthlySurplus,
    affordableContribution,
    affordabilityStatus,
    emergencyReserve,
    risk,
    goalAchievementStrategy: goalAchievement,
    riskMinimisationStrategy: riskMinimisation,
    referenceSavingsOnly,
    referenceDebtOnly,
    referenceEquityOnly,
    eligibleAlternatives: alternatives,
    evaluatedStrategy: evaluatedType,
    feasibilityStatus: feasibility.status,
    feasibilityReason: feasibility.reason,
    permittedAdjustments: feasibility.adjustments,
    exceedsDeclaredLimitWarning,
    zeroContributionWarning,
  };
}

/** Expose monthly rate conversion helper for tests and UI transparency */
export { annualToMonthlyRate };
