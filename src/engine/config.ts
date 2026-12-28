/**
 * Authoritative GoalEngine configuration.
 * Values mirror financial_engine__Assumptions and synthetic_market_data__Assumptions.
 * No optionalSafetyBuffer (explicitly removed — exact PRD formula G = PV * (1 + i)^(n / 12)).
 */
export const ENGINE_CONFIG = {
  brandName: 'GoalEngine',
  allowedDurations: [6, 12, 18, 24, 36] as const,
  minAge: 18,
  maxAge: 100,

  // Annual effective expected return & inflation assumptions
  goalInflationAnnual: 0.05,
  savingsAnnualReturn: 0.03,
  debtAnnualReturn: 0.07,
  equityAnnualReturn: 0.1, // Baseline expected-return assumption; Normal_Feed is separate demo path

  // Asset class proxy risk scores (0–100 scale)
  riskScoreAsset: {
    savings: 0,
    debt: 30,
    equity: 100,
  },

  // Allocation grid increment (integer percent steps: 231 candidate mixes)
  allocationStepPct: 5,

  // Risk-minimisation deterministic funded-ratio proxy (NOT a probability of success)
  riskMinFundedRatioThreshold: 0.95,

  // Emergency reserve target coverage months by income stability
  emergencyReserveMonths: {
    very_predictable: 3,
    mostly_predictable: 4,
    varies_significantly: 6,
  } as const,

  // Risk capacity component scores
  incomeStabilityScore: {
    very_predictable: 100,
    mostly_predictable: 60,
    varies_significantly: 20,
  } as const,

  riskCapacityWeights: {
    incomeStability: 0.4,
    emergencyFund: 0.3,
    monthlySurplus: 0.3,
  },

  // Risk preference / tolerance scores
  riskPreferenceScore: {
    protect: 20,
    balance: 60,
    growth: 100,
  } as const,

  // Goal-duration risk limits
  durationRiskLimit: {
    short: 20, // 6–12 months
    medium: 50, // 13–24 months
    long: 75, // 25–36 months
  },

  // Screen 9 materiality threshold: shortfall increase as share of inflation-adjusted goal target
  shortfallMaterialityThreshold: 0.05,

  // Upper rate-change bound for M14 — explicitly unconfigured so M14 remains DISABLED
  m14UpperRateChangeBound: null as number | null,

  // Exact product copy for paused state when monthly income is ₹0
  zeroIncomePausedMessage:
    'Planning paused — monthly income is required to generate an investment strategy.',

  // Optional sample persona (ONLY Rohan's five known PRD fields; no fabricated finances)
  samplePersonaRohan: {
    name: 'Rohan',
    age: 24,
    employmentCategory: 'Other' as const,
    employmentOther: 'Software developer',
    goalCategory: 'Vehicle' as const,
    goalName: 'Motorcycle',
    durationMonths: 24 as const,
  },
};

export type AllowedDuration = (typeof ENGINE_CONFIG.allowedDurations)[number];

export const STORAGE_KEY = 'goalengine_mvp_state_v1';
export const STORAGE_SCHEMA_VERSION = 1;
