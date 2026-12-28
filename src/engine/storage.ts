import { ENGINE_CONFIG, STORAGE_KEY, STORAGE_SCHEMA_VERSION } from './config';
import type { AppState, CanonicalInputs } from './types';

export function createBlankInputs(): CanonicalInputs {
  return {
    profile: {
      name: '',
      age: null,
      employmentCategory: '',
      employmentOther: '',
      monthlyIncome: null,
      incomeStability: null,
    },
    goal: {
      category: '',
      customCategory: '',
      name: '',
      currentCost: null,
      durationMonths: null,
    },
    finances: {
      monthlyEssentialExpenses: null,
      existingGoalSavings: null,
      existingGoalInvestments: null,
      currentEmergencySavings: null,
      declaredMaxContribution: null,
      confirmedZeroExpenses: false,
    },
    risk: {
      riskPreference: null,
    },
    inflationAnnual: ENGINE_CONFIG.goalInflationAnnual,
    savingsAnnualReturn: ENGINE_CONFIG.savingsAnnualReturn,
    debtAnnualReturn: ENGINE_CONFIG.debtAnnualReturn,
    equityAnnualReturn: ENGINE_CONFIG.equityAnnualReturn,
  };
}

export function createInitialAppState(): AppState {
  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    currentScreen: 'screen_0',
    onboardingCompleted: false,
    savedAt: null,
    samplePersonaUsed: false,
    inputs: createBlankInputs(),
    inputsConfirmed: false,
    inputsDirtySinceCalculation: false,
    proposedStrategy: 'goal_achievement',
    proposedCustomMixId: null,
    baselineHistory: [],
    dashboardStrategyView: 'goal_achievement',
    manualCorpusOverride: null,
    manualCorpusUpdatedAt: null,
    activeScenarioResult: null,
    reassessmentEvents: [],
    positiveUpdate: null,
    pendingRevision: null,
  };
}

/**
 * Prefills ONLY Rohan's 5 known PRD fields.
 * Leaves ALL financial, income, expense, emergency-fund, and risk fields completely blank.
 */
export function applyRohanSamplePersona(prev: CanonicalInputs): CanonicalInputs {
  const rohan = ENGINE_CONFIG.samplePersonaRohan;
  return {
    ...prev,
    profile: {
      ...prev.profile,
      name: rohan.name,
      age: rohan.age,
      employmentCategory: rohan.employmentCategory,
      employmentOther: rohan.employmentOther,
      monthlyIncome: null,
      incomeStability: null,
    },
    goal: {
      ...prev.goal,
      category: rohan.goalCategory,
      customCategory: '',
      name: rohan.goalName,
      currentCost: null,
      durationMonths: rohan.durationMonths,
    },
    finances: {
      monthlyEssentialExpenses: null,
      existingGoalSavings: null,
      existingGoalInvestments: null,
      currentEmergencySavings: null,
      declaredMaxContribution: null,
      confirmedZeroExpenses: false,
    },
    risk: {
      riskPreference: null,
    },
  };
}

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (parsed.schemaVersion !== STORAGE_SCHEMA_VERSION || !parsed.inputs) {
      return createInitialAppState();
    }
    // Ensure previously loaded sample-persona prefills do not reappear for users who never completed onboarding
    if (parsed.samplePersonaUsed && !parsed.onboardingCompleted) {
      return createInitialAppState();
    }
    return {
      ...createInitialAppState(),
      ...parsed,
      samplePersonaUsed: false,
      inputs: {
        ...createBlankInputs(),
        ...parsed.inputs,
        profile: { ...createBlankInputs().profile, ...parsed.inputs.profile },
        goal: { ...createBlankInputs().goal, ...parsed.inputs.goal },
        finances: { ...createBlankInputs().finances, ...parsed.inputs.finances },
        risk: { ...createBlankInputs().risk, ...parsed.inputs.risk },
      },
    };
  } catch {
    return createInitialAppState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...state, savedAt: new Date().toISOString() }),
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearAppState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
