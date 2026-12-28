import type { AllowedDuration } from './config';

export type ScreenId =
  | 'screen_0'
  | 'screen_1'
  | 'screen_2'
  | 'screen_3'
  | 'screen_4'
  | 'screen_5'
  | 'screen_6'
  | 'screen_7'
  | 'screen_8'
  | 'screen_9'
  | 'screen_10';

export type EmploymentCategory =
  | 'Student'
  | 'Salaried'
  | 'Self-employed'
  | 'Business owner'
  | 'Freelancer / Gig worker'
  | 'Other';

export type IncomeStabilityOnboarding = 'stable' | 'variable' | 'uncertain';
export type IncomeStabilityCanonical =
  | 'very_predictable'
  | 'mostly_predictable'
  | 'varies_significantly';

export type RiskPreference = 'protect' | 'balance' | 'growth';

export type GoalCategory =
  | 'Vehicle'
  | 'Travel'
  | 'Education'
  | 'Technology'
  | 'Lifestyle'
  | 'Custom';

export type StrategyType = 'goal_achievement' | 'risk_minimisation';

export type FeasibilityStatus =
  | 'Achievable'
  | 'Needs adjustment'
  | 'Currently unfeasible';

export interface UserProfile {
  name: string;
  age: number | null;
  employmentCategory: EmploymentCategory | '';
  employmentOther: string;
  monthlyIncome: number | null;
  incomeStability: IncomeStabilityCanonical | null;
}

export interface GoalDetails {
  category: GoalCategory | '';
  customCategory: string;
  name: string;
  currentCost: number | null;
  durationMonths: AllowedDuration | null;
}

export interface FinancialPosition {
  monthlyEssentialExpenses: number | null;
  existingGoalSavings: number | null;
  existingGoalInvestments: number | null;
  currentEmergencySavings: number | null;
  declaredMaxContribution: number | null;
  confirmedZeroExpenses: boolean;
}

export interface RiskQuestionnaire {
  riskPreference: RiskPreference | null;
}

export interface CanonicalInputs {
  profile: UserProfile;
  goal: GoalDetails;
  finances: FinancialPosition;
  risk: RiskQuestionnaire;
  inflationAnnual: number;
  savingsAnnualReturn: number;
  debtAnnualReturn: number;
  equityAnnualReturn: number;
}

export type PauseReason = 'ZERO_INCOME' | 'ZERO_EXPENSES_UNCONFIRMED' | null;

export interface EmergencyReserveResult {
  requiredMonths: number | null;
  requiredReserve: number | null;
  currentReserve: number | null;
  shortfall: number | null;
  statusFlag: 'OK' | 'SHORTFALL' | 'REVIEW_REQUIRED' | 'PENDING';
  message: string;
}

export interface RiskAssessment {
  incomeStabilityScore: number | null;
  emergencyAdequacyScore: number | null;
  emergencyFundFlag: 'OK' | 'REVIEW_REQUIRED' | 'PENDING';
  monthlySurplusScore: number | null;
  riskCapacityScore: number | null;
  riskToleranceScore: number | null;
  durationRiskLimit: number | null;
  permittedRiskScore: number | null;
  riskLimitSource:
    | 'MIN_OF_ALL_THREE'
    | 'TOLERANCE_AND_DURATION_ONLY_REVIEW_REQUIRED'
    | 'UNASSESSED';
  notes: string[];
}

export interface AllocationMix {
  id: string;
  savingsPct: number; // integer 0..100 step 5
  debtPct: number; // integer 0..100 step 5
  equityPct: number; // integer 0..100 step 5
  savingsWeight: number;
  debtWeight: number;
  equityWeight: number;
  portfolioRiskScore: number;
  expectedAnnualReturn: number;
  expectedMonthlyRate: number;
}

export interface StrategyResult {
  strategyType: StrategyType | 'custom_active_blend';
  label: string;
  description: string;
  allocation: AllocationMix;
  monthlyContributionUsed: number;
  requiredMonthlyContribution: number;
  projectedCorpus: number;
  targetAmount: number;
  fundingShortfall: number;
  fundingSurplus: number;
  fundedRatioPct: number; // 0..∞ internal full precision percentage
  meetsThreshold: boolean;
  riskScore: number;
  assumptionsSummary: string[];
  monthlySeries: MonthlySnapshot[];
}

export interface MonthlySnapshot {
  month: number;
  savingsBalance: number;
  debtBalance: number;
  equityBalance: number;
  totalBalance: number;
  contributionMade: number;
  targetToDate: number;
  equityMonthlyReturnUsed: number;
  annualInflationUsed: number;
  savingsAnnualUsed: number;
  debtAnnualUsed: number;
}

export interface PermittedAdjustment {
  type: 'extend_duration' | 'switch_to_goal_achievement' | 'increase_contribution';
  title: string;
  detail: string;
  closesGap: boolean;
  newDurationMonths?: AllowedDuration;
  newMonthlyContribution?: number;
  newStrategy?: StrategyType;
  resultingProjectedCorpus: number;
  resultingFundedRatioPct: number;
}

export interface FeasibilityResult {
  paused: boolean;
  pauseReason: PauseReason;
  pauseMessage: string | null;
  goalTarget: number; // Exact G = PV * (1 + i)^(n / 12)
  currentGoalCorpus: number;
  monthlySurplus: number | null;
  affordableContribution: number; // Strictly Ca = min(Cmax, max(0, I - E))
  affordabilityStatus:
    | 'Within stated capacity'
    | 'Capped by monthly surplus'
    | 'No monthly surplus'
    | 'Pending expenses input';
  emergencyReserve: EmergencyReserveResult;
  risk: RiskAssessment;
  goalAchievementStrategy: StrategyResult | null;
  riskMinimisationStrategy: StrategyResult | null;
  referenceSavingsOnly: StrategyResult | null;
  referenceDebtOnly: StrategyResult | null;
  referenceEquityOnly: StrategyResult | null;
  eligibleAlternatives: StrategyResult[];
  evaluatedStrategy: StrategyType;
  feasibilityStatus: FeasibilityStatus | null;
  feasibilityReason: string;
  permittedAdjustments: PermittedAdjustment[];
  exceedsDeclaredLimitWarning: boolean;
  zeroContributionWarning: boolean;
}

export type SyntheticEventType =
  | 'equity_return_shock'
  | 'equity_path_override'
  | 'goal_inflation_schedule_override'
  | 'return_assumption_delta'
  | 'income_multiplier'
  | 'contribution_pause';

export interface NormalizedScenarioEvent {
  scenarioId: string;
  eventType: SyntheticEventType;
  startMonth: number;
  endMonth: number;
  metric: string;
  value: number;
  unit: string;
  scope: string;
  implementationNotes: string;
}

export interface ScenarioDefinition {
  id: string;
  name: string;
  type: string;
  eventWindowLabel: string;
  headlineMagnitude: number | null;
  description: string;
  scope: string;
  userGuidance: string;
  isUpside: boolean;
  enabled: boolean;
  disabledReason?: string;
  events: NormalizedScenarioEvent[];
}

export interface NormalFeedTick {
  tick: number;
  simulatedMonth: number;
  equityIndexStart1000: number;
  equityMonthlyReturn: number;
  debtAnnualAssumption: number;
  savingsAnnualAssumption: number;
  goalInflationAnnualBaseline: number;
  repoRateDisplayOnly: number;
}

export interface ScenarioInputsOverride {
  scenarioId: string;
  useNormalDemoFeed?: boolean;
  monthlyContributionOverride?: number;
  durationMonthsOverride?: AllowedDuration;
  allocationOverride?: AllocationMix;
}

export interface ScenarioResult {
  id: string;
  label: string;
  scenarioDefinition: ScenarioDefinition | null;
  isSynthetic: boolean;
  sourceLabel: string; // e.g., "Simulated scenario" or "Manually updated balance"
  useNormalDemoFeed: boolean;
  durationMonths: AllowedDuration;
  allocationUsed: AllocationMix;
  baselineTarget: number;
  scenarioTarget: number;
  baselineCorpusEnd: number;
  scenarioCorpusEnd: number;
  baselineShortfall: number;
  scenarioShortfall: number;
  deltaCorpus: number;
  deltaShortfall: number;
  fundedRatioPct: number;
  baselineFeasibility: FeasibilityStatus;
  scenarioFeasibility: FeasibilityStatus;
  monthlySeries: MonthlySnapshot[];
  notes: string[];
  contributionOverrideUsed: number | null;
  missedContributionMonths: number[];
  effectiveInflationNote: string;
}

export interface BaselinePlanVersion {
  version: number;
  createdAt: string;
  strategyType: StrategyType;
  allocation: AllocationMix;
  monthlyContribution: number;
  durationMonths: AllowedDuration;
  goalTarget: number;
  projectedCorpus: number;
  fundedRatioPct: number;
  fundingShortfall: number;
  feasibilityStatus: FeasibilityStatus;
  currentGoalCorpus: number;
  corpusSource: 'user_entered' | 'simulated' | 'manual_update';
  assumptions: {
    inflationAnnual: number;
    savingsAnnualReturn: number;
    debtAnnualReturn: number;
    equityAnnualReturn: number;
  };
  note: string;
  emergencyFundFlag: 'OK' | 'REVIEW_REQUIRED' | 'PENDING';
}

export interface ReassessmentEvent {
  id: string;
  dedupeKey: string;
  title: string;
  description: string;
  whyItMatters: string;
  source: 'simulated' | 'manual_update';
  scenarioId: string | null;
  createdAt: string;
  baselineFeasibility: FeasibilityStatus;
  updatedFeasibility: FeasibilityStatus;
  baselineTarget: number;
  updatedTarget: number;
  baselineCorpus: number;
  updatedCorpus: number;
  baselineShortfall: number;
  updatedShortfall: number;
  shortfallIncrease: number;
  materialityThresholdAmount: number;
  triggerReasons: string[];
  status: 'pending' | 'dismissed' | 'accepted' | 'kept_existing';
  scenarioSnapshot: ScenarioResult | null;
}

export interface PositiveUpdateBanner {
  id: string;
  title: string;
  description: string;
  previousFeasibility: FeasibilityStatus;
  newFeasibility: FeasibilityStatus;
  deltaCorpus: number;
  newFundedRatioPct: number;
  scenarioId: string | null;
  createdAt: string;
  dismissed: boolean;
}

export interface PendingRevision {
  eventId: string;
  event: ReassessmentEvent;
  originalBaseline: BaselinePlanVersion;
  postEventNoChange: StrategyResult;
  proposedOption: StrategyResult | null;
  proposedLabel: string;
  proposedRationale: string;
  proposedDurationMonths: AllowedDuration;
  proposedMonthlyContribution: number;
  alternativeOptions: StrategyResult[];
}

export interface GeminiScenarioRequest {
  type:
    | 'none'
    | 'contribution_change'
    | 'duration_change'
    | 'strategy_switch'
    | 'synthetic_scenario';
  monthlyContribution?: number;
  durationMonths?: AllowedDuration;
  strategy?: StrategyType;
  scenarioId?: string;
}

export interface GeminiAssistResponse {
  explanation: string;
  assumptionsUsed: string[];
  limitations: string[];
  scenarioRequest: GeminiScenarioRequest;
  suggestedFollowUps: string[];
  requiresUserApproval: boolean;
}

export interface AppState {
  schemaVersion: number;
  currentScreen: ScreenId;
  onboardingCompleted: boolean;
  savedAt: string | null;
  samplePersonaUsed: boolean;

  inputs: CanonicalInputs;
  inputsConfirmed: boolean;
  inputsDirtySinceCalculation: boolean;

  // Screen 6 proposed plan (not yet active)
  proposedStrategy: StrategyType;
  proposedCustomMixId: string | null;

  // Screen 7 / 10 versioned active baseline history (latest = active)
  baselineHistory: BaselinePlanVersion[];

  // Screen 8 comparison toggle (does not mutate active baseline)
  dashboardStrategyView: StrategyType;

  // Manual corpus override on Screen 8
  manualCorpusOverride: number | null;
  manualCorpusUpdatedAt: string | null;

  // Active scenario simulation on Screen 8 (separate from active baseline)
  activeScenarioResult: ScenarioResult | null;

  // Material adverse events (Screen 9)
  reassessmentEvents: ReassessmentEvent[];

  // Upside positive update banner (inside Screen 8 only)
  positiveUpdate: PositiveUpdateBanner | null;

  // Pending revision awaiting explicit decision on Screen 10
  pendingRevision: PendingRevision | null;
}
