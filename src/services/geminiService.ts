import type {
  BaselinePlanVersion,
  CanonicalInputs,
  FeasibilityResult,
  GeminiAssistResponse,
  PendingRevision,
  ReassessmentEvent,
  ScenarioResult,
  ScreenId,
} from '../engine/types';
import type { Language } from '../i18n/translations';

export interface GeminiAssistContext {
  screen: ScreenId;
  question: string;
  language?: Language;
  inputs: CanonicalInputs;
  engineResult: FeasibilityResult;
  activeBaseline: BaselinePlanVersion | null;
  activeScenario: ScenarioResult | null;
  pendingEvent: ReassessmentEvent | null;
  pendingRevision: PendingRevision | null;
}

/**
 * Builds a minimal, privacy-safe engine context object (no passwords, IDs, or fabricated fields).
 */
export function buildEngineContextPayload(params: Omit<GeminiAssistContext, 'question'>) {
  const { inputs, engineResult, activeBaseline, activeScenario, pendingEvent, pendingRevision } =
    params;
  return {
    goal: {
      category: inputs.goal.category || null,
      name: inputs.goal.name || null,
      presentCostInr: inputs.goal.currentCost,
      durationMonths: inputs.goal.durationMonths,
      inflationAnnualAssumption: inputs.inflationAnnual,
      futureGoalTargetInr: Number(engineResult.goalTarget.toFixed(2)),
    },
    finances: {
      monthlyIncomeInr: inputs.profile.monthlyIncome,
      monthlyEssentialExpensesInr: inputs.finances.monthlyEssentialExpenses,
      confirmedZeroExpenses: inputs.finances.confirmedZeroExpenses,
      monthlySurplusInr: engineResult.monthlySurplus,
      declaredMaxContributionInr: inputs.finances.declaredMaxContribution,
      affordableMonthlyContributionInr: Number(engineResult.affordableContribution.toFixed(2)),
      affordabilityStatus: engineResult.affordabilityStatus,
      currentGoalCorpusInr: Number(engineResult.currentGoalCorpus.toFixed(2)),
    },
    emergencyReserve: {
      requiredMonths: engineResult.emergencyReserve.requiredMonths,
      requiredReserveInr: engineResult.emergencyReserve.requiredReserve,
      currentReserveInr: engineResult.emergencyReserve.currentReserve,
      shortfallInr: engineResult.emergencyReserve.shortfall,
      flag: engineResult.emergencyReserve.statusFlag,
    },
    riskAssessment: {
      incomeStability: inputs.profile.incomeStability,
      riskPreference: inputs.risk.riskPreference,
      incomeStabilityScore: engineResult.risk.incomeStabilityScore,
      emergencyAdequacyScore: engineResult.risk.emergencyAdequacyScore,
      emergencyFundFlag: engineResult.risk.emergencyFundFlag,
      monthlySurplusScore: engineResult.risk.monthlySurplusScore,
      riskCapacityScore: engineResult.risk.riskCapacityScore,
      riskToleranceScore: engineResult.risk.riskToleranceScore,
      durationRiskLimit: engineResult.risk.durationRiskLimit,
      permittedRiskScore: engineResult.risk.permittedRiskScore,
      riskLimitSource: engineResult.risk.riskLimitSource,
    },
    feasibility: {
      paused: engineResult.paused,
      pauseReason: engineResult.pauseReason,
      pauseMessage: engineResult.pauseMessage,
      evaluatedStrategy: engineResult.evaluatedStrategy,
      status: engineResult.feasibilityStatus,
      reason: engineResult.feasibilityReason,
      permittedAdjustments: engineResult.permittedAdjustments.map((a) => ({
        type: a.type,
        title: a.title,
        newDurationMonths: a.newDurationMonths ?? null,
        newMonthlyContributionInr: a.newMonthlyContribution ?? null,
        resultingFundedRatioPct: Number(a.resultingFundedRatioPct.toFixed(1)),
      })),
    },
    strategies: {
      goalAchievement: engineResult.goalAchievementStrategy
        ? {
            savingsPct: engineResult.goalAchievementStrategy.allocation.savingsPct,
            debtPct: engineResult.goalAchievementStrategy.allocation.debtPct,
            equityPct: engineResult.goalAchievementStrategy.allocation.equityPct,
            riskScore: engineResult.goalAchievementStrategy.riskScore,
            expectedAnnualReturn: Number(
              engineResult.goalAchievementStrategy.allocation.expectedAnnualReturn.toFixed(4),
            ),
            requiredMonthlyContributionInr: Number(
              engineResult.goalAchievementStrategy.requiredMonthlyContribution.toFixed(2),
            ),
            projectedCorpusInr: Number(
              engineResult.goalAchievementStrategy.projectedCorpus.toFixed(2),
            ),
            fundingShortfallInr: Number(
              engineResult.goalAchievementStrategy.fundingShortfall.toFixed(2),
            ),
            fundingSurplusInr: Number(
              engineResult.goalAchievementStrategy.fundingSurplus.toFixed(2),
            ),
            fundedRatioPct: Number(
              engineResult.goalAchievementStrategy.fundedRatioPct.toFixed(1),
            ),
          }
        : null,
      riskMinimisation: engineResult.riskMinimisationStrategy
        ? {
            savingsPct: engineResult.riskMinimisationStrategy.allocation.savingsPct,
            debtPct: engineResult.riskMinimisationStrategy.allocation.debtPct,
            equityPct: engineResult.riskMinimisationStrategy.allocation.equityPct,
            riskScore: engineResult.riskMinimisationStrategy.riskScore,
            expectedAnnualReturn: Number(
              engineResult.riskMinimisationStrategy.allocation.expectedAnnualReturn.toFixed(4),
            ),
            requiredMonthlyContributionInr: Number(
              engineResult.riskMinimisationStrategy.requiredMonthlyContribution.toFixed(2),
            ),
            projectedCorpusInr: Number(
              engineResult.riskMinimisationStrategy.projectedCorpus.toFixed(2),
            ),
            fundingShortfallInr: Number(
              engineResult.riskMinimisationStrategy.fundingShortfall.toFixed(2),
            ),
            fundingSurplusInr: Number(
              engineResult.riskMinimisationStrategy.fundingSurplus.toFixed(2),
            ),
            fundedRatioPct: Number(
              engineResult.riskMinimisationStrategy.fundedRatioPct.toFixed(1),
            ),
          }
        : null,
    },
    assumptions: {
      savingsAnnualReturn: inputs.savingsAnnualReturn,
      debtAnnualReturn: inputs.debtAnnualReturn,
      equityAnnualReturn: inputs.equityAnnualReturn,
      goalInflationAnnual: inputs.inflationAnnual,
      optionalSafetyBufferRemoved: true,
      deterministicModelNoProbability: true,
    },
    activeBaseline: activeBaseline
      ? {
          version: activeBaseline.version,
          strategyType: activeBaseline.strategyType,
          savingsPct: activeBaseline.allocation.savingsPct,
          debtPct: activeBaseline.allocation.debtPct,
          equityPct: activeBaseline.allocation.equityPct,
          monthlyContributionInr: activeBaseline.monthlyContribution,
          durationMonths: activeBaseline.durationMonths,
          goalTargetInr: Number(activeBaseline.goalTarget.toFixed(2)),
          projectedCorpusInr: Number(activeBaseline.projectedCorpus.toFixed(2)),
          fundedRatioPct: Number(activeBaseline.fundedRatioPct.toFixed(1)),
          feasibilityStatus: activeBaseline.feasibilityStatus,
        }
      : null,
    activeHypotheticalScenario: activeScenario
      ? {
          label: activeScenario.label,
          sourceLabel: activeScenario.sourceLabel,
          durationMonths: activeScenario.durationMonths,
          scenarioTargetInr: Number(activeScenario.scenarioTarget.toFixed(2)),
          scenarioCorpusEndInr: Number(activeScenario.scenarioCorpusEnd.toFixed(2)),
          deltaCorpusInr: Number(activeScenario.deltaCorpus.toFixed(2)),
          scenarioShortfallInr: Number(activeScenario.scenarioShortfall.toFixed(2)),
          fundedRatioPct: Number(activeScenario.fundedRatioPct.toFixed(1)),
          baselineFeasibility: activeScenario.baselineFeasibility,
          scenarioFeasibility: activeScenario.scenarioFeasibility,
        }
      : null,
    pendingEvent: pendingEvent
      ? {
          title: pendingEvent.title,
          source: pendingEvent.source,
          whyItMatters: pendingEvent.whyItMatters,
          baselineFeasibility: pendingEvent.baselineFeasibility,
          updatedFeasibility: pendingEvent.updatedFeasibility,
          updatedShortfallInr: Number(pendingEvent.updatedShortfall.toFixed(2)),
        }
      : null,
    pendingRevision: pendingRevision
      ? {
          proposedLabel: pendingRevision.proposedLabel,
          proposedRationale: pendingRevision.proposedRationale,
          proposedDurationMonths: pendingRevision.proposedDurationMonths,
          proposedMonthlyContributionInr: pendingRevision.proposedMonthlyContribution,
        }
      : null,
  };
}

export async function askGeminiAssistant(
  params: GeminiAssistContext,
): Promise<GeminiAssistResponse> {
  const language: Language = params.language === 'hinglish' ? 'hinglish' : 'en';
  const isHinglish = language === 'hinglish';
  const controller = new AbortController();
  // Keep slightly above the server's 25s timeout so distinct server errors (429/503/504) surface intact
  const timeoutId = window.setTimeout(() => controller.abort(), 35000);

  try {
    const res = await fetch('/api/gemini/assist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        screen: params.screen,
        question: params.question,
        language,
        context: buildEngineContextPayload(params),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as Partial<GeminiAssistResponse> & {
      error?: string;
      errorCode?: string;
    };

    if (!res.ok) {
      if (data.error) {
        throw new Error(data.error);
      }
      if (res.status === 429) {
        throw new Error(
          isHinglish
            ? 'Gemini ki rate limit ya daily quota poora ho gaya hai. Aapke financial calculations available hain — kripya baad mein phir try karein.'
            : 'Gemini rate limit or daily quota reached. Your financial calculations remain available — please retry later.',
        );
      }
      if (res.status === 503) {
        throw new Error(
          isHinglish
            ? 'Gemini explanation service abhi temporarily unavailable hai. Kripya thodi der mein phir try karein.'
            : 'The Gemini explanation service is temporarily unavailable. Please retry shortly.',
        );
      }
      if (res.status === 504 || res.status === 408) {
        throw new Error(
          isHinglish
            ? 'Server par request ka time out ho gaya. Kripya thodi der baad phir try karein.'
            : 'The explanation request timed out on the server. Please retry in a moment.',
        );
      }
      throw new Error(
        isHinglish
          ? 'Explanation service abhi temporarily unavailable hai. Kripya thodi der mein phir try karein.'
          : 'The explanation service is temporarily unavailable. Please try again in a moment.',
      );
    }

    return {
      explanation:
        data.explanation ||
        (isHinglish ? 'Koi jawaab nahi mila.' : 'No explanation returned.'),
      assumptionsUsed: Array.isArray(data.assumptionsUsed) ? data.assumptionsUsed : [],
      limitations: Array.isArray(data.limitations) ? data.limitations : [],
      scenarioRequest: data.scenarioRequest || { type: 'none' },
      suggestedFollowUps: Array.isArray(data.suggestedFollowUps) ? data.suggestedFollowUps : [],
      requiresUserApproval: true,
    };
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(
        isHinglish
          ? 'Server ka jawaab aane se pehle connection time out ho gaya. Kripya apna connection check karke phir try karein.'
          : 'The connection timed out before the server responded. Please check your connection and retry.',
      );
    }
    throw err instanceof Error
      ? err
      : new Error(
          isHinglish
            ? 'Abhi explanation service se connect nahi ho pa raha hai.'
            : 'Unable to reach the explanation service right now.',
        );
  } finally {
    window.clearTimeout(timeoutId);
  }
}
