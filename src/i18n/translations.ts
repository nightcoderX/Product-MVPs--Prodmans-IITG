import type {
  EmploymentCategory,
  FeasibilityStatus,
  GoalCategory,
  IncomeStabilityCanonical,
  PermittedAdjustment,
  ReassessmentEvent,
  RiskPreference,
  ScenarioDefinition,
  StrategyResult,
} from '../engine/types';
import { formatINR } from '../engine/format';

export type Language = 'en' | 'hinglish';

export interface Translations {
  lang: {
    english: string;
    hinglish: string;
    ariaLabel: string;
  };
  common: {
    back: string;
    continue: string;
    saveAndExit: string;
    askGemini: string;
    cancel: string;
    dismiss: string;
    retry: string;
    months: string;
    monthShort: string;
    monthLabel: string;
    perMonth: string;
    perAnnum: string;
    notSet: string;
    notSelected: string;
    skipped: string;
    savings: string;
    debt: string;
    equity: string;
    riskScore: string;
    totalAllocation: string;
    goalAchievement: string;
    riskMinimisation: string;
    riskMinShort: string;
    howThisWorks: string;
    whyRecommended: string;
    calculationDetails: string;
    importantAssumptions: string;
  };
  nav: {
    homeAria: string;
    primaryAria: string;
    progressAria: string;
    profile: string;
    goal: string;
    finances: string;
    risk: string;
    review: string;
    feasibility: string;
    strategies: string;
    dashboard: string;
    alerts: (count: number) => string;
    inputs: string;
    editProfile: string;
    footerDisclaimer: string;
    resetSavedData: string;
  };
  app: {
    toastSaved: string;
    toastPlanActivated: (version: number) => string;
    toastRevisedActivated: (version: number) => string;
    toastExistingKept: string;
    toastCleared: string;
    toastAdverseDetected: string;
    toastPositiveUpdate: string;
    toastBalanceAdverse: string;
    toastBalancePositive: string;
    toastBalanceSaved: string;
    errConfirmBaselineFirst: string;
    errUnableScenario: string;
    resetDialogTitle: string;
    resetDialogAria: string;
    resetDialogBody: string;
    clearEverything: string;
    savedExitTitle: string;
    savedExitBody: string;
    resumePlanning: string;
    noActivePlanTitle: string;
    noActivePlanBody: string;
    startPlanning: string;
  };
  charts: {
    allocationAria: (s: number, d: number, e: number) => string;
    noProjectionYet: string;
    baselineProjection: string;
    simulatedPath: string;
    inflationAdjustedTarget: string;
    projectionAria: string;
    reviewRequiredBar: string;
    emergencyNotCalculated: string;
    savedLabel: (amount: string) => string;
    ofTarget: (pct: string, req: string) => string;
  };
  screen0: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    ageLabel: string;
    ageHelper: (min: number, max: number) => string;
    employmentLabel: string;
    employmentPlaceholder: string;
    employmentOtherLabel: string;
    employmentOtherPlaceholder: string;
    incomeLabel: string;
    incomeHelper: string;
    zeroIncomeNoteSuffix: string;
    stabilityLabel: string;
    stabilityHelper: string;
    privacyNote: string;
    errName: string;
    errAge: (min: number, max: number) => string;
    errEmployment: string;
    errEmploymentOther: string;
    errIncome: string;
    errStability: string;
    stabilityOptions: Record<IncomeStabilityCanonical, { title: string; description: string }>;
  };
  screen1: {
    title: string;
    subtitle: string;
    categoryLabel: string;
    customCategoryLabel: string;
    customCategoryPlaceholder: string;
    goalNameLabel: string;
    goalNamePlaceholder: string;
    currentCostLabel: string;
    currentCostHelper: string;
    durationLabel: string;
    durationHelper: string;
    errCategory: string;
    errCustomCategory: string;
    errName: string;
    errCurrentCost: string;
    errDuration: string;
    categories: Record<GoalCategory, { title: string; helper: string }>;
  };
  screen2: {
    title: string;
    subtitle: string;
    incomeLabel: string;
    incomeHelper: string;
    expensesLabel: string;
    expensesHelper: string;
    zeroExpensesTitle: string;
    zeroExpensesBody: string;
    zeroExpensesCheckbox: string;
    goalSavingsLabel: string;
    goalSavingsHelper: string;
    goalInvestmentsLabel: string;
    goalInvestmentsOptional: string;
    goalInvestmentsHelper: string;
    emergencyLabel: string;
    emergencyHelper: string;
    maxContribLabel: string;
    maxContribHelper: string;
    zeroContribWarning: string;
    exceedsSurplusWarning: (surplus: string) => string;
    efFloorTitle: string;
    efFloorBody: string;
    efFloor3m: string;
    efFloor4m: string;
    efFloor6m: string;
    livePreviewTitle: string;
    monthlySurplusLabel: string;
    monthlySurplusSublabel: string;
    affordableContribLabel: string;
    affordableContribSublabel: string;
    requiredReserveLabel: string;
    monthsCoverage: (m: number) => string;
    reserveShortfallLabel: string;
    errIncome: string;
    errExpenses: string;
    errZeroExpenses: string;
    errGoalSavings: string;
    errGoalInvestments: string;
    errEmergency: string;
    errMaxContribution: string;
  };
  screen3: {
    title: string;
    subtitle: string;
    stabilityQuestion: string;
    stabilityHelper: string;
    preferenceQuestion: string;
    preferenceHelper: string;
    errStability: string;
    errPreference: string;
    stabilityChoices: Record<IncomeStabilityCanonical, { title: string; description: string }>;
    riskPreferences: Record<RiskPreference, { title: string; description: string }>;
  };
  screen4: {
    title: string;
    subtitle: string;
    zeroIncomeWarning: string;
    zeroExpensesWarning: string;
    basicProfileTitle: string;
    editProfile: string;
    goalDetailsTitle: string;
    editGoal: string;
    financialPositionTitle: string;
    editFinances: string;
    emergencyReserveTitle: string;
    riskProfileTitle: string;
    editRiskProfile: string;
    nameLabel: string;
    ageLabel: string;
    employmentLabel: string;
    incomeLabel: string;
    stabilityLabel: string;
    goalCategoryLabel: string;
    goalNameLabel: string;
    currentCostLabel: string;
    targetDurationLabel: string;
    expensesLabel: string;
    goalSavingsLabel: string;
    goalInvestmentsLabel: string;
    emergencySavingsLabel: string;
    declaredMaxLabel: string;
    requiredReserveLabel: string;
    reserveShortfallLabel: string;
    emergencyExcludedNote: string;
    investmentPreferenceLabel: string;
    confirmCalculating: string;
    confirmAndCalculate: string;
  };
  screen5: {
    pausedTitle: string;
    monthlyIncomeRequired: string;
    zeroExpensesConfirmNeeded: string;
    pausedExplanation: string;
    targetLabel: string;
    targetPausedSublabel: (months: number, infPct: string) => string;
    currentCorpusLabel: string;
    protectedExcluded: string;
    updateMonthlyIncome: string;
    reviewEssentialExpenses: string;
    backToReview: string;
    title: string;
    subtitle: string;
    zeroExpensesNotice: (score: string) => string;
    kpiTargetLabel: string;
    kpiTargetSub: (infPct: string) => string;
    kpiCorpusLabel: string;
    kpiCorpusSub: string;
    kpiProjectedLabel: string;
    kpiProjectedSub: (retPct: string) => string;
    kpiFundedRatioLabel: string;
    kpiFundedRatioSub: string;
    feasibilityStatusLabel: string;
    permittedAdjustmentsTitle: string;
    contribComparisonTitle: string;
    reqContribLabel: string;
    reqContribSub: (retPct: string) => string;
    affordableContribLabel: string;
    affordableContribSub: (status: string) => string;
    projectedShortfallLabel: string;
    noShortfall: string;
    projectedSurplusLabel: string;
    exceedsDeclaredWarning: (surplus: string, affordable: string) => string;
    benchmarksTitle: string;
    savingsOnly: (pct: string, amt: string) => string;
    debtOnly: (pct: string, amt: string) => string;
    equityOnly: (pct: string, amt: string) => string;
    protectedReserveTitle: string;
    requiredReserveLabel: string;
    monthsEssential: (m: number) => string;
    currentEmergencyLabel: string;
    reserveShortfallLabel: string;
    assumptionsTitle: string;
    assumptionsBody: (s: string, d: string, e: string, inf: string) => string;
    editInputs: string;
    continueToStrategies: string;
  };
  screen6: {
    unavailableTitle: string;
    backToFeasibility: string;
    title: string;
    subtitle: string;
    selectorAria: string;
    proposedAltLabel: string;
    strategyALabel: string;
    strategyBLabel: string;
    projectedMetricsTitle: string;
    targetGoalAmount: string;
    projectedGoalCorpus: string;
    fundedRatio: string;
    notProbability: string;
    projectedShortfall: string;
    projectedSurplus: string;
    reqMonthlyContrib: string;
    currentAffordableContrib: string;
    expectedAnnualReturn: string;
    riskScoreVsLimit: string;
    reviewRequiredCapOnly: string;
    maxPermittedRisk: string;
    previewOnlyNote: string;
    sideBySideTitle: string;
    colStrategy: string;
    colAllocation: string;
    colRiskScore: string;
    colProjectedCorpus: string;
    colFundedRatio: string;
    tradeoffSummary: (amount: string, moreOrLess: 'more' | 'less', riskDiff: string) => string;
    hideAlternatives: string;
    exploreAlternatives: string;
    otherEligibleTitle: string;
    allMixesLimit: (limit: string) => string;
    noAdditionalMixes: string;
    colMix: string;
    colRisk: string;
    colExpectedReturn: string;
    colAction: string;
    selected: string;
    preview: string;
    selectStrategy: string;
  };
  screen7: {
    noPlanTitle: string;
    noPlanBody: string;
    title: string;
    subtitle: string;
    goalSummaryTitle: string;
    goalNameLabel: string;
    targetLabel: string;
    goalDurationLabel: string;
    selectedStrategyTitle: string;
    contributionPlanTitle: string;
    recommendedMonthlyLabel: string;
    affordableMonthlyLabel: string;
    differenceLabel: string;
    shortPerMonth: (amt: string) => string;
    belowYourLimit: (amt: string) => string;
    investmentAllocationTitle: string;
    projectedOutcomeTitle: string;
    projectedGoalValue: string;
    projectedShortfall: string;
    projectedSurplus: string;
    fundedRatio: string;
    fundedRatioSub: string;
    protectedReserveTitle: string;
    requiredReserve: string;
    currentReserve: string;
    shortfall: string;
    emergencyProtectedNote: string;
    risksTitle: string;
    risksBody: (s: string, d: string, e: string, inf: string) => string;
    editPlan: string;
    confirmPlan: string;
  };
  screen8: {
    title: string;
    planVersion: (v: number) => string;
    sourceManual: string;
    sourceSimulated: string;
    sourceUserEntered: string;
    comparisonAria: string;
    dismissUpdate: string;
    reassessmentNeeded: (title: string) => string;
    reviewNotification: string;
    kpiTarget: string;
    kpiCorpus: string;
    achievedSoFar: (pct: string) => string;
    kpiProjected: string;
    fundedRatioInline: (pct: string) => string;
    kpiContribution: string;
    activePrefix: (label: string) => string;
    btnSimulate: string;
    btnUpdateContribution: string;
    btnUpdateBalance: string;
    btnViewAllocation: string;
    simTitle: string;
    simSubtitle: string;
    returnToBaseline: string;
    syntheticScenarioLabel: string;
    disabledOptionSuffix: string;
    whatIfTimeline: string;
    supportedPresets: string;
    whatIfContribution: string;
    activePlanUses: (amt: string) => string;
    testActiveBlend: (mix: string) => string;
    useNormalFeed: string;
    m14DisabledNote: string;
    runSimulation: string;
    simOutcomeBanner: string;
    simCorpus: string;
    diffVsBaseline: string;
    simTarget: string;
    simFundedRatio: string;
    contribTitle: string;
    contribSubtitle: string;
    newContribLabel: string;
    contribUpdatedMsg: string;
    saveContribution: string;
    balanceTitle: string;
    balanceSubtitle: string;
    updatedBalanceLabel: string;
    lastManuallyUpdated: (ts: string) => string;
    updateBalanceBtn: string;
    allocationTitle: string;
    expectedReturnsSummary: (s: string, d: string, e: string) => string;
    inflationAssumptionsSummary: (inf: string) => string;
    trajectoryTitle: string;
    overlaying: (label: string) => string;
    activeBaselinePlan: string;
    comparisonView: (matches: boolean) => string;
    projectedCorpusLabel: string;
    fundedRatioLabel: string;
    riskScoreLabel: string;
    emergencyReserveTitle: string;
    historyTitle: string;
    colVersion: string;
    colStrategy: string;
    colAllocation: string;
    colContribution: string;
    colProjected: string;
    colNote: string;
  };
  screen9: {
    noAlertsTitle: string;
    noAlertsBody: string;
    backToDashboard: string;
    sourceSimulated: string;
    sourceManual: string;
    whyMattersTitle: string;
    feasibilityStatus: string;
    targetLabel: string;
    projectedGoalValue: string;
    projectedShortfall: string;
    materialityThreshold: string;
    materialityThresholdSub: string;
    notModifiedNote: string;
    reviewImpact: string;
  };
  screen10: {
    noPendingTitle: string;
    noPendingBody: string;
    backToDashboard: string;
    title: string;
    subtitle: string;
    whatChangedTitle: string;
    sourceLabel: string;
    sourceSimulated: string;
    sourceManual: string;
    comparisonTitle: string;
    colMetric: string;
    colOriginal: (v: number) => string;
    colUnchanged: string;
    colProposed: string;
    metricProjected: string;
    metricShortfall: string;
    metricContribution: string;
    metricAllocation: string;
    selectedAltTag: string;
    proposedTag: string;
    fundedRatioInline: (pct: string) => string;
    riskScoreInline: (score: string) => string;
    hideAlternatives: string;
    exploreAlternatives: string;
    keepExisting: string;
    acceptRevised: string;
  };
  gemini: {
    ariaLabel: string;
    title: string;
    subtitle: string;
    closeAria: string;
    privacyNote: string;
    suggestedQuestions: string;
    loadingTitle: string;
    loadingSubtitle: string;
    questionPrefix: string;
    assumptionsUsed: string;
    limitations: string;
    hypotheticalTag: string;
    projectedCorpus: string;
    goalTarget: string;
    fundedRatio: string;
    feasibility: string;
    engineComputedNote: string;
    inputAria: string;
    inputPlaceholder: string;
    sendAria: string;
    fallbackError: string;
    suggestedPrompts: {
      screen_5: string[];
      screen_6: string[];
      screen_8: string[];
      screen_9: string[];
      screen_10: string[];
      default: string[];
    };
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    lang: {
      english: 'English',
      hinglish: 'Hinglish',
      ariaLabel: 'Select language',
    },
    common: {
      back: 'Back',
      continue: 'Continue',
      saveAndExit: 'Save and Exit',
      askGemini: 'Ask Gemini',
      cancel: 'Cancel',
      dismiss: 'Dismiss',
      retry: 'Retry',
      months: 'months',
      monthShort: 'm',
      monthLabel: 'Month',
      perMonth: '/month',
      perAnnum: 'p.a.',
      notSet: 'Not set',
      notSelected: 'Not selected',
      skipped: 'Skipped',
      savings: 'Savings',
      debt: 'Debt',
      equity: 'Equity',
      riskScore: 'Risk score',
      totalAllocation: 'Total allocation',
      goalAchievement: 'Goal Achievement',
      riskMinimisation: 'Risk Minimisation',
      riskMinShort: 'Risk Min.',
      howThisWorks: 'How does this work?',
      whyRecommended: 'Why are we recommending this?',
      calculationDetails: 'Calculation details',
      importantAssumptions: 'Important assumptions',
    },
    nav: {
      homeAria: 'GoalEngine home',
      primaryAria: 'Primary navigation',
      progressAria: 'Onboarding progress',
      profile: 'Profile',
      goal: 'Goal',
      finances: 'Finances',
      risk: 'Risk',
      review: 'Review',
      feasibility: 'Feasibility',
      strategies: 'Strategies',
      dashboard: 'Dashboard',
      alerts: (count) => `Alerts (${count})`,
      inputs: 'Inputs',
      editProfile: 'Edit Profile',
      footerDisclaimer:
        'GoalEngine uses deterministic expected-value projections and synthetic scenarios for illustration only. Projections are not guaranteed returns or investment advice.',
      resetSavedData: 'Reset saved data',
    },
    app: {
      toastSaved: 'Progress saved in your browser. Return anytime to resume.',
      toastPlanActivated: (v) => `Plan v${v} activated.`,
      toastRevisedActivated: (v) => `Revised plan v${v} activated.`,
      toastExistingKept: 'Existing baseline plan kept and acknowledgement recorded.',
      toastCleared: 'Saved data cleared.',
      toastAdverseDetected: 'A material adverse event was detected. Select Review notification.',
      toastPositiveUpdate: 'Positive update: feasibility improved under this simulated outcome.',
      toastBalanceAdverse: 'Balance updated. A material change needs your review.',
      toastBalancePositive: 'Balance updated — positive feasibility improvement.',
      toastBalanceSaved: 'Manually updated balance saved.',
      errConfirmBaselineFirst: 'Please confirm a baseline plan before running simulations.',
      errUnableScenario: 'Unable to run scenario simulation.',
      resetDialogTitle: 'Reset saved data?',
      resetDialogAria: 'Reset saved data',
      resetDialogBody:
        'This clears your profile, goal inputs, baseline plan history, and simulated events stored locally in this browser.',
      clearEverything: 'Clear everything',
      savedExitTitle: 'Progress saved',
      savedExitBody:
        "Your inputs are saved in this browser's local storage. Return anytime to pick up exactly where you left off.",
      resumePlanning: 'Resume planning',
      noActivePlanTitle: 'No active plan yet',
      noActivePlanBody:
        'Complete your onboarding assessment and confirm a strategy to activate your goal dashboard.',
      startPlanning: 'Start planning',
    },
    charts: {
      allocationAria: (s, d, e) => `Allocation: ${s}% Savings, ${d}% Debt, ${e}% Equity`,
      noProjectionYet: 'No projection series available yet.',
      baselineProjection: 'Baseline projection',
      simulatedPath: 'Simulated path',
      inflationAdjustedTarget: 'Inflation-adjusted target',
      projectionAria: 'Projected goal corpus over time compared to target',
      reviewRequiredBar:
        'REVIEW_REQUIRED — zero essential expenses confirmed; automatic emergency-fund score skipped.',
      emergencyNotCalculated: 'Emergency reserve not yet calculated.',
      savedLabel: (amount) => `${amount} saved`,
      ofTarget: (pct, req) => `${pct} of ${req}`,
    },
    screen0: {
      title: "Let's get to know you",
      subtitle: 'Tell us a little about yourself so we can make your goal plan more relevant.',
      nameLabel: 'Name',
      namePlaceholder: 'Your first name',
      ageLabel: 'Age',
      ageHelper: (min, max) => `Minimum age is ${min} (upper bound configurable, currently ${max}).`,
      employmentLabel: 'Employment',
      employmentPlaceholder: 'Select employment category',
      employmentOtherLabel: 'Specify employment type',
      employmentOtherPlaceholder: 'e.g. Software developer',
      incomeLabel: 'Monthly take-home income',
      incomeHelper:
        'You may enter ₹0 to finish onboarding, though investment strategy generation stays paused until monthly income is added.',
      zeroIncomeNoteSuffix: 'You can still complete onboarding and update your income later.',
      stabilityLabel: 'Income stability',
      stabilityHelper: 'You can review or refine this answer during your risk check.',
      privacyNote:
        'We never ask for PAN, Aadhaar, bank details, or brokerage credentials. All data stays locally in your browser.',
      errName: 'Please enter your name.',
      errAge: (min, max) => `Please enter a whole age between ${min} and ${max}.`,
      errEmployment: 'Please select your employment category.',
      errEmploymentOther: 'Please specify your employment type.',
      errIncome: 'Please enter your monthly take-home income (0 is allowed).',
      errStability: 'Please select how predictable your income is.',
      stabilityOptions: {
        very_predictable: {
          title: 'Stable',
          description: 'My income is fixed and predictable every month.',
        },
        mostly_predictable: {
          title: 'Variable',
          description: 'My income changes, but I earn regularly.',
        },
        varies_significantly: {
          title: 'Uncertain',
          description: 'My income is irregular or currently uncertain.',
        },
      },
    },
    screen1: {
      title: 'What are you saving for?',
      subtitle:
        "Set a goal and tell us when you want to achieve it. We'll estimate how much it may cost by then.",
      categoryLabel: 'Goal category',
      customCategoryLabel: 'Custom category',
      customCategoryPlaceholder: 'e.g. Home setup',
      goalNameLabel: 'Goal name',
      goalNamePlaceholder: 'e.g. Motorcycle',
      currentCostLabel: 'Current estimated cost',
      currentCostHelper:
        "Enter today's estimated price — do not add inflation yourself. Our financial engine calculates the future target.",
      durationLabel: 'Target duration',
      durationHelper: 'Choose one of the five supported timelines.',
      errCategory: 'Please choose a goal category.',
      errCustomCategory: 'Please enter a category name.',
      errName: 'Please give your goal a name.',
      errCurrentCost: 'Please enter a current estimated cost greater than ₹0.',
      errDuration: 'Please select one of the supported goal timelines.',
      categories: {
        Vehicle: { title: 'Vehicle', helper: 'Bike or car' },
        Travel: { title: 'Travel', helper: 'Domestic or international trip' },
        Education: { title: 'Education', helper: 'Course or higher studies' },
        Technology: { title: 'Technology', helper: 'Laptop or phone' },
        Lifestyle: { title: 'Lifestyle', helper: 'Wedding or major purchase' },
        Custom: { title: 'Custom', helper: 'Any other short-term goal' },
      },
    },
    screen2: {
      title: "Let's understand your finances",
      subtitle:
        'This helps us estimate how much you can comfortably set aside without using money meant for emergencies.',
      incomeLabel: 'Monthly take-home income',
      incomeHelper: 'Prefilled from your basic profile. Editing updates your shared profile.',
      expensesLabel: 'Monthly essential expenses',
      expensesHelper:
        'Include rent, food, bills, transport, EMIs and other necessary monthly expenses.',
      zeroExpensesTitle: 'REVIEW_REQUIRED — Essential expenses are ₹0',
      zeroExpensesBody:
        'Strategy generation stays paused until you enter non-zero essential expenses or explicitly confirm ₹0. If you confirm, we will skip the emergency-fund component while retaining the REVIEW_REQUIRED flag without assigning an automatic risk score.',
      zeroExpensesCheckbox:
        'I explicitly confirm my monthly essential expenses are ₹0 and understand the emergency-fund check will be skipped (REVIEW_REQUIRED retained, no automatic score assigned).',
      goalSavingsLabel: 'Existing savings for this goal',
      goalSavingsHelper: 'Only enter money already set aside for this specific goal.',
      goalInvestmentsLabel: 'Existing investments for this goal',
      goalInvestmentsOptional: 'Enter 0 if none',
      goalInvestmentsHelper:
        'Current market value of investments earmarked for this goal only. Do not include retirement funds.',
      emergencyLabel: 'Current emergency savings',
      emergencyHelper:
        'Separate savings for unexpected expenses. This money is protected and never counted toward your goal.',
      maxContribLabel: 'Maximum monthly contribution capacity',
      maxContribHelper:
        'What is the maximum amount you are comfortable setting aside for this goal every month?',
      zeroContribWarning:
        'With ₹0 monthly contribution, your goal can only be reached through existing goal savings and expected returns, which may make it difficult to achieve.',
      exceedsSurplusWarning: (surplus) =>
        `Your declared maximum contribution exceeds your current monthly surplus (${surplus}). Please review this amount. We keep your entered value intact and cap affordable contributions strictly at Ca = min(Cmax, max(0, I − E)).`,
      efFloorTitle: 'Emergency Fund Floor',
      efFloorBody:
        'Your emergency savings are treated as a protected reserve. We will not count this money towards your goal or recommend using it for investments towards this goal.',
      efFloor3m: 'Very predictable income · 3 months of essential expenses',
      efFloor4m: 'Mostly predictable income · 4 months of essential expenses',
      efFloor6m: 'Varies significantly · 6 months of essential expenses',
      livePreviewTitle: 'Live preview',
      monthlySurplusLabel: 'Monthly surplus',
      monthlySurplusSublabel: 'Income − essential expenses',
      affordableContribLabel: 'Affordable monthly contribution',
      affordableContribSublabel: 'min(declared max, max(0, surplus))',
      requiredReserveLabel: 'Required emergency reserve',
      monthsCoverage: (m) => `${m} months coverage`,
      reserveShortfallLabel: 'Emergency reserve shortfall',
      errIncome: 'Please enter monthly take-home income (0 is allowed).',
      errExpenses: 'Please enter your monthly essential expenses.',
      errZeroExpenses:
        'Essential expenses are ₹0 (REVIEW_REQUIRED). Please correct this amount or explicitly confirm zero essential expenses below.',
      errGoalSavings: 'Enter existing goal savings (0 if none).',
      errGoalInvestments: 'Please enter a non-negative amount.',
      errEmergency: 'Enter your separate emergency savings balance (0 if none).',
      errMaxContribution:
        'Enter the maximum monthly amount you are comfortable setting aside (0 is allowed).',
    },
    screen3: {
      title: "Let's understand your comfort with risk",
      subtitle:
        'Your income stability and comfort with market fluctuations help us set sensible investment limits.',
      stabilityQuestion: 'How predictable is your monthly income?',
      stabilityHelper:
        'Prefilled from your profile selection. Changing this updates your emergency reserve requirement too.',
      preferenceQuestion: 'What matters more to you when investing?',
      preferenceHelper:
        'No option is preselected — choose the approach that matches your genuine comfort level.',
      errStability: 'Please confirm how predictable your monthly income is.',
      errPreference: 'Please choose what matters more to you when investing.',
      stabilityChoices: {
        very_predictable: {
          title: 'Very predictable',
          description: 'Fixed monthly income that arrives consistently (3-month reserve target).',
        },
        mostly_predictable: {
          title: 'Mostly predictable',
          description: 'Regular income with some variation across months (4-month reserve target).',
        },
        varies_significantly: {
          title: 'Varies significantly',
          description: 'Irregular or currently uncertain cash flows (6-month reserve target).',
        },
      },
      riskPreferences: {
        protect: {
          title: 'Protecting my money',
          description: 'I prefer stability and want to avoid losses, even if growth is slower.',
        },
        balance: {
          title: 'Balancing safety and growth',
          description: 'I can accept some fluctuations for a reasonable expectation of growth.',
        },
        growth: {
          title: 'Growing my money, even with fluctuations',
          description: 'I am comfortable with market ups and downs for potentially higher growth.',
        },
      },
    },
    screen4: {
      title: 'Review your details',
      subtitle: 'Check that everything looks right. You can edit any section before we build your plan.',
      zeroIncomeWarning:
        'Planning paused — monthly income is required to generate an investment strategy. You may proceed to see your paused summary or edit your income first.',
      zeroExpensesWarning:
        'REVIEW_REQUIRED retained: You confirmed ₹0 monthly essential expenses. The emergency-fund component will be skipped with no automatic emergency-fund or risk-capacity score assigned.',
      basicProfileTitle: 'Basic profile',
      editProfile: 'Edit profile',
      goalDetailsTitle: 'Goal details',
      editGoal: 'Edit goal',
      financialPositionTitle: 'Financial position',
      editFinances: 'Edit finances',
      emergencyReserveTitle: 'Emergency reserve',
      riskProfileTitle: 'Risk profile',
      editRiskProfile: 'Edit risk profile',
      nameLabel: 'Name',
      ageLabel: 'Age',
      employmentLabel: 'Employment',
      incomeLabel: 'Monthly take-home income',
      stabilityLabel: 'Income stability',
      goalCategoryLabel: 'Goal category',
      goalNameLabel: 'Goal name',
      currentCostLabel: 'Current estimated cost',
      targetDurationLabel: 'Target duration',
      expensesLabel: 'Monthly essential expenses',
      goalSavingsLabel: 'Existing goal savings',
      goalInvestmentsLabel: 'Existing goal investments',
      emergencySavingsLabel: 'Current emergency savings',
      declaredMaxLabel: 'Declared max monthly contribution',
      requiredReserveLabel: 'Required reserve',
      reserveShortfallLabel: 'Reserve shortfall',
      emergencyExcludedNote:
        'Emergency savings are protected and strictly excluded from your goal corpus.',
      investmentPreferenceLabel: 'Investment preference',
      confirmCalculating: 'Building your goal assessment...',
      confirmAndCalculate: 'Confirm and Calculate',
    },
    screen5: {
      pausedTitle: 'Planning paused',
      monthlyIncomeRequired: 'Monthly income required',
      zeroExpensesConfirmNeeded: 'REVIEW_REQUIRED — Essential expenses need confirmation',
      pausedExplanation:
        'No risk score, investment allocation, or zero-allocation strategy has been generated while planning is paused. Your inflation-adjusted goal target and current goal savings are preserved below.',
      targetLabel: 'Inflation-adjusted goal target',
      targetPausedSublabel: (m, infPct) =>
        `${m} months · ${infPct}% p.a. assumed inflation · no safety buffer`,
      currentCorpusLabel: 'Current goal corpus',
      protectedExcluded: 'Protected emergency savings excluded',
      updateMonthlyIncome: 'Update monthly income',
      reviewEssentialExpenses: 'Review essential expenses',
      backToReview: 'Back to review',
      title: "Here's how achievable your goal is",
      subtitle:
        'Based on your goal, current savings, and monthly contribution capacity — evaluated using Goal Achievement within your permitted risk limit.',
      zeroExpensesNotice: (score) =>
        `REVIEW_REQUIRED retained: Essential expenses are confirmed as ₹0, so the emergency-fund component is skipped without assigning an automatic emergency-fund or composite risk-capacity score. Permitted risk reflects your stated risk preference and goal duration only (${score}).`,
      kpiTargetLabel: 'Inflation-adjusted target',
      kpiTargetSub: (infPct) => `No safety buffer · ${infPct} p.a.`,
      kpiCorpusLabel: 'Current goal corpus',
      kpiCorpusSub: 'Emergency savings excluded',
      kpiProjectedLabel: 'Projected goal value',
      kpiProjectedSub: (retPct) => `Goal Achievement · ${retPct} p.a.`,
      kpiFundedRatioLabel: 'Funded ratio',
      kpiFundedRatioSub: 'Deterministic share of target (not a probability)',
      feasibilityStatusLabel: 'Feasibility status',
      permittedAdjustmentsTitle: 'Permitted adjustments that close the gap',
      contribComparisonTitle: 'Contribution comparison',
      reqContribLabel: 'Required monthly contribution',
      reqContribSub: (retPct) => `Under Goal Achievement (${retPct} p.a.)`,
      affordableContribLabel: 'Affordable monthly contribution',
      affordableContribSub: (status) =>
        `Strict cap: min(declared max, max(0, surplus)) · ${status}`,
      projectedShortfallLabel: 'Projected funding shortfall',
      noShortfall: '₹0 (No shortfall)',
      projectedSurplusLabel: 'Projected surplus above target',
      exceedsDeclaredWarning: (surplus, affordable) =>
        `Your declared maximum exceeds your current monthly surplus (${surplus}), so calculations are capped at ${affordable}/month.`,
      benchmarksTitle: 'Single-asset reference benchmarks',
      savingsOnly: (pct, amt) => `Savings only (${pct}): ${amt}/mo`,
      debtOnly: (pct, amt) => `Debt only (${pct}): ${amt}/mo`,
      equityOnly: (pct, amt) => `Equity only (${pct}): ${amt}/mo`,
      protectedReserveTitle: 'Protected emergency reserve',
      requiredReserveLabel: 'Required reserve',
      monthsEssential: (m) => `${m} months of essential expenses`,
      currentEmergencyLabel: 'Current emergency savings',
      reserveShortfallLabel: 'Emergency reserve shortfall',
      assumptionsTitle: 'Key modelling assumptions',
      assumptionsBody: (s, d, e, inf) =>
        `Projections use deterministic expected annual effective returns (Savings ${s}, Debt ${d}, Equity ${e}) and ${inf} annual goal inflation with month-end contributions and no safety buffer. Returns are illustrative estimates, not guarantees, and funded ratio is not a probability of success.`,
      editInputs: 'Edit inputs',
      continueToStrategies: 'Continue to Strategies',
    },
    screen6: {
      unavailableTitle: 'Strategies unavailable',
      backToFeasibility: 'Back to Feasibility',
      title: 'Choose how you want to approach your goal',
      subtitle:
        'Compare a strategy focused on reaching your target with one focused on minimising investment risk.',
      selectorAria: 'Investment strategy selector',
      proposedAltLabel: 'Selected alternative mix (proposed only)',
      strategyALabel: 'Strategy A · Proposed selection',
      strategyBLabel: 'Strategy B · Proposed selection',
      projectedMetricsTitle: 'Projected metrics (deterministic estimate)',
      targetGoalAmount: 'Target goal amount',
      projectedGoalCorpus: 'Projected goal corpus',
      fundedRatio: 'Funded ratio',
      notProbability: 'Not a probability of success',
      projectedShortfall: 'Projected funding shortfall',
      projectedSurplus: 'Projected surplus',
      reqMonthlyContrib: 'Required monthly contribution',
      currentAffordableContrib: 'Current affordable contribution',
      expectedAnnualReturn: 'Expected annual return (blended)',
      riskScoreVsLimit: 'Portfolio risk score vs limit',
      reviewRequiredCapOnly: 'REVIEW_REQUIRED (tolerance & duration cap only)',
      maxPermittedRisk: 'Max permitted risk score',
      previewOnlyNote:
        'Switching between strategies previews outcomes only and does not activate a plan until you confirm on the next screen.',
      sideBySideTitle: 'Side-by-side trade-off',
      colStrategy: 'Strategy',
      colAllocation: 'Allocation (S / D / E)',
      colRiskScore: 'Risk score',
      colProjectedCorpus: 'Projected corpus',
      colFundedRatio: 'Funded ratio',
      tradeoffSummary: (amount, moreOrLess, riskDiff) =>
        `Goal Achievement projects ${amount} ${moreOrLess} than Risk Minimisation with a proxy risk score difference of ${riskDiff} points.`,
      hideAlternatives: 'Hide alternatives',
      exploreAlternatives: 'Explore alternatives',
      otherEligibleTitle: 'Other eligible engine allocations',
      allMixesLimit: (limit) => `All mixes satisfy permitted risk ≤ ${limit}`,
      noAdditionalMixes:
        'No additional distinct allocations fall within your current permitted risk limit.',
      colMix: 'Mix (S / D / E)',
      colRisk: 'Risk',
      colExpectedReturn: 'Expected return',
      colAction: 'Action',
      selected: 'Selected',
      preview: 'Preview',
      selectStrategy: 'Select this strategy',
    },
    screen7: {
      noPlanTitle: 'No plan ready yet',
      noPlanBody: 'Please review your goal feasibility first.',
      title: 'Your goal plan is ready',
      subtitle:
        'Review your contribution and investment allocation before activating your plan. No real investment transaction is executed.',
      goalSummaryTitle: 'Goal summary',
      goalNameLabel: 'Goal name',
      targetLabel: 'Inflation-adjusted target',
      goalDurationLabel: 'Goal duration',
      selectedStrategyTitle: 'Selected strategy',
      contributionPlanTitle: 'Contribution plan',
      recommendedMonthlyLabel: 'Recommended monthly contribution',
      affordableMonthlyLabel: 'Your affordable monthly contribution',
      differenceLabel: 'Difference',
      shortPerMonth: (amt) => `${amt} short per month`,
      belowYourLimit: (amt) => `${amt} below your limit`,
      investmentAllocationTitle: 'Investment allocation',
      projectedOutcomeTitle: 'Projected outcome',
      projectedGoalValue: 'Projected goal value',
      projectedShortfall: 'Projected shortfall',
      projectedSurplus: 'Projected surplus',
      fundedRatio: 'Funded ratio',
      fundedRatioSub: 'Deterministic share of target (not a probability)',
      protectedReserveTitle: 'Protected emergency reserve',
      requiredReserve: 'Required reserve',
      currentReserve: 'Current reserve',
      shortfall: 'Shortfall',
      emergencyProtectedNote: 'Emergency savings remain protected and excluded from goal funds.',
      risksTitle: 'Risks and assumptions',
      risksBody: (s, d, e, inf) =>
        `Expected returns (Savings ${s}, Debt ${d}, Equity ${e}) and ${inf} goal inflation are illustrative assumptions, not guarantees. Confirming saves a versioned baseline plan locally in your browser without executing any real orders.`,
      editPlan: 'Edit Plan',
      confirmPlan: 'Confirm Plan',
    },
    screen8: {
      title: 'Your goal dashboard',
      planVersion: (v) => `Plan v${v}`,
      sourceManual: 'Manually updated balance',
      sourceSimulated: 'Simulated portfolio value',
      sourceUserEntered: 'User-entered starting corpus',
      comparisonAria: 'Strategy comparison view',
      dismissUpdate: 'Dismiss update',
      reassessmentNeeded: (title) => `Reassessment needed — ${title}`,
      reviewNotification: 'Review notification',
      kpiTarget: 'Goal target',
      kpiCorpus: 'Current goal corpus',
      achievedSoFar: (pct) => `${pct} achieved so far`,
      kpiProjected: 'Projected completion',
      fundedRatioInline: (pct) => `Funded ratio ${pct}`,
      kpiContribution: 'Monthly contribution',
      activePrefix: (label) => `Active: ${label}`,
      btnSimulate: 'Simulate a change',
      btnUpdateContribution: 'Update contribution',
      btnUpdateBalance: 'Update balance',
      btnViewAllocation: 'View allocation',
      simTitle: 'Simulate a change (synthetic & hypothetical)',
      simSubtitle:
        'Results are displayed separately from your active baseline plan. Months 25–36 always revert to baseline assumptions.',
      returnToBaseline: 'Return to baseline view',
      syntheticScenarioLabel: 'Synthetic scenario',
      disabledOptionSuffix: ' (Disabled — upper bound unconfigured)',
      whatIfTimeline: 'What-if timeline',
      supportedPresets: 'Supported presets only: 6, 12, 18, 24 or 36 months.',
      whatIfContribution: 'What-if monthly contribution',
      activePlanUses: (amt) => `Active plan uses ${amt}/month.`,
      testActiveBlend: (mix) => `Test my active allocation blend (${mix})`,
      useNormalFeed:
        'Use Normal_Feed synthetic demo path (5.50% CAGR; separate from 10% expected baseline)',
      m14DisabledNote:
        'M14 (Rate-hike cycle) stays disabled until an upper rate-change bound is explicitly configured.',
      runSimulation: 'Run simulation',
      simOutcomeBanner: 'Simulated outcome — does not modify active baseline',
      simCorpus: 'Simulated corpus',
      diffVsBaseline: 'Difference vs baseline',
      simTarget: 'Simulated target',
      simFundedRatio: 'Simulated funded ratio',
      contribTitle: 'Update monthly contribution',
      contribSubtitle:
        'Updates your declared maximum contribution and recalculates strictly within Ca = min(Cmax, max(0, I − E)).',
      newContribLabel: 'New monthly contribution limit',
      contribUpdatedMsg: 'Contribution updated and plan recalculated.',
      saveContribution: 'Save contribution',
      balanceTitle: 'Manually updated balance',
      balanceSubtitle:
        'Enter your updated goal-specific balance (excluding emergency savings). Values are clearly labelled as manually updated — GoalEngine is not connected to any bank or broker.',
      updatedBalanceLabel: 'Updated goal balance',
      lastManuallyUpdated: (ts) => `Last manually updated: ${ts}`,
      updateBalanceBtn: 'Update balance & reassess',
      allocationTitle: 'Active allocation & assumptions',
      expectedReturnsSummary: (s, d, e) =>
        `Expected annual returns: Savings ${s}% · Debt ${d}% · Equity ${e}%`,
      inflationAssumptionsSummary: (inf) =>
        `Goal inflation: ${inf}% p.a. · No safety buffer · Deterministic expected-value model`,
      trajectoryTitle: 'Goal projection trajectory',
      overlaying: (label) => `Overlaying ${label}`,
      activeBaselinePlan: 'Active baseline plan',
      comparisonView: (matches) =>
        `Comparison view (${matches ? 'matches active plan' : 'alternative — not active'})`,
      projectedCorpusLabel: 'Projected corpus',
      fundedRatioLabel: 'Funded ratio',
      riskScoreLabel: 'Risk score',
      emergencyReserveTitle: 'Emergency reserve',
      historyTitle: 'Baseline plan history',
      colVersion: 'Version',
      colStrategy: 'Strategy',
      colAllocation: 'Allocation',
      colContribution: 'Contribution',
      colProjected: 'Projected',
      colNote: 'Note',
    },
    screen9: {
      noAlertsTitle: 'No pending alerts',
      noAlertsBody: 'No material adverse event currently requires reassessment.',
      backToDashboard: 'Back to Dashboard',
      sourceSimulated: 'Simulated event · Requires reassessment',
      sourceManual: 'Manually updated balance · Requires reassessment',
      whyMattersTitle: 'Why this matters to your goal',
      feasibilityStatus: 'Feasibility status',
      targetLabel: 'Inflation-adjusted target',
      projectedGoalValue: 'Projected goal value',
      projectedShortfall: 'Projected shortfall',
      materialityThreshold: 'Materiality threshold',
      materialityThresholdSub: '5% of inflation-adjusted goal target (configurable)',
      notModifiedNote:
        'Your active baseline plan has not been modified automatically. Select Review impact to inspect recalculated options before deciding.',
      reviewImpact: 'Review impact',
    },
    screen10: {
      noPendingTitle: 'No revision pending',
      noPendingBody: 'Return to your dashboard to monitor your plan or run a scenario.',
      backToDashboard: 'Back to Dashboard',
      title: 'Your plan may need an adjustment',
      subtitle: "Here's how the recent change affects your goal and what you could do next.",
      whatChangedTitle: 'What changed',
      sourceLabel: 'Source',
      sourceSimulated: 'Simulated scenario (illustrative, not live market data)',
      sourceManual: 'Manually updated goal balance',
      comparisonTitle: 'Original versus revised outcome',
      colMetric: 'Metric',
      colOriginal: (v) => `Original baseline (v${v})`,
      colUnchanged: 'If unchanged',
      colProposed: 'Proposed revision',
      metricProjected: 'Projected goal value',
      metricShortfall: 'Funding shortfall',
      metricContribution: 'Monthly contribution',
      metricAllocation: 'Allocation (S / D / E)',
      selectedAltTag: 'Selected alternative adjustment',
      proposedTag: 'Proposed adjustment',
      fundedRatioInline: (pct) => `Funded ratio ${pct}`,
      riskScoreInline: (score) => `Risk score ${score}`,
      hideAlternatives: 'Hide alternatives',
      exploreAlternatives: 'Explore Alternatives',
      keepExisting: 'Keep Existing Plan',
      acceptRevised: 'Accept Revised Plan',
    },
    gemini: {
      ariaLabel: 'Ask Gemini assistant',
      title: 'Ask Gemini',
      subtitle: 'Explains deterministic engine outputs · Never modifies your active plan',
      closeAria: 'Close assistant',
      privacyNote:
        'Questions are sent with your current goal summary and engine outputs only. No bank or personal identity credentials are collected or sent.',
      suggestedQuestions: 'Suggested questions',
      loadingTitle: 'Generating explanation...',
      loadingSubtitle:
        'Checking your question against the approved deterministic engine values.',
      questionPrefix: 'Question',
      assumptionsUsed: 'Assumptions used',
      limitations: 'Limitations',
      hypotheticalTag: 'Hypothetical scenario result — not your active plan',
      projectedCorpus: 'Projected corpus',
      goalTarget: 'Goal target',
      fundedRatio: 'Funded ratio',
      feasibility: 'Feasibility',
      engineComputedNote:
        "Calculated by GoalEngine's deterministic engine. Explicit approval in the main interface is required to change your active plan.",
      inputAria: 'Ask a question about your goal plan',
      inputPlaceholder: 'Ask about your plan or test a what-if...',
      sendAria: 'Send question',
      fallbackError: 'The explanation service is temporarily unavailable.',
      suggestedPrompts: {
        screen_5: [
          'Why is my goal currently feasible or unfeasible?',
          'How much more would I need to save each month?',
          'What happens if I extend my timeline to 36 months?',
          'Explain my emergency reserve.',
        ],
        screen_6: [
          'Why is this allocation recommended?',
          'Compare Goal Achievement and Risk Minimisation.',
          'Why is my equity exposure capped here?',
          'What if I save ₹1,000 more per month?',
        ],
        screen_8: [
          'What happens if the equity market drops 15% at month 18?',
          'What if I extend my timeline to 36 months?',
          'Compare my active plan with the alternative strategy.',
          'What is my chance of success?',
        ],
        screen_9: [
          'Why did this event trigger reassessment?',
          'How much did my projected shortfall change?',
          'Explain whether this data is simulated or real.',
        ],
        screen_10: [
          'Why did my original projection change?',
          'Explain the trade-offs of accepting vs keeping my plan.',
          'What happens if I keep my existing plan?',
        ],
        default: [
          'Explain how GoalEngine calculates my target.',
          'Why are emergency savings kept separate?',
        ],
      },
    },
  },

  hinglish: {
    lang: {
      english: 'English',
      hinglish: 'Hinglish',
      ariaLabel: 'Bhasha chunein',
    },
    common: {
      back: 'Peeche',
      continue: 'Aage badhein',
      saveAndExit: 'Save karke bahar jayein',
      askGemini: 'Gemini se poochhein',
      cancel: 'Cancel',
      dismiss: 'Band karein',
      retry: 'Phir try karein',
      months: 'mahine',
      monthShort: 'm',
      monthLabel: 'Mahina',
      perMonth: '/mahina',
      perAnnum: 'p.a.',
      notSet: 'Set nahi hai',
      notSelected: 'Select nahi hua',
      skipped: 'Skip kiya gaya',
      savings: 'Savings',
      debt: 'Debt',
      equity: 'Equity',
      riskScore: 'Risk score',
      totalAllocation: 'Total allocation',
      goalAchievement: 'Goal Achievement',
      riskMinimisation: 'Risk Minimisation',
      riskMinShort: 'Risk Min.',
      howThisWorks: 'Yeh kaise kaam karta hai?',
      whyRecommended: 'Hum yeh kyun recommend kar rahe hain?',
      calculationDetails: 'Calculation ki details',
      importantAssumptions: 'Zaroori assumptions',
    },
    nav: {
      homeAria: 'GoalEngine home',
      primaryAria: 'Mukhya navigation',
      progressAria: 'Onboarding progress',
      profile: 'Profile',
      goal: 'Goal',
      finances: 'Finances',
      risk: 'Risk',
      review: 'Review',
      feasibility: 'Feasibility',
      strategies: 'Strategies',
      dashboard: 'Dashboard',
      alerts: (count) => `Alerts (${count})`,
      inputs: 'Inputs',
      editProfile: 'Profile edit karein',
      footerDisclaimer:
        'GoalEngine sirf illustration ke liye deterministic expected-value projections aur synthetic scenarios use karta hai. Ye guaranteed returns ya investment advice nahi hai.',
      resetSavedData: 'Saved data reset karein',
    },
    app: {
      toastSaved: 'Aapki progress browser mein save ho gayi hai. Kabhi bhi wapas resume kar sakte hain.',
      toastPlanActivated: (v) => `Plan v${v} activate ho gaya.`,
      toastRevisedActivated: (v) => `Revised plan v${v} activate ho gaya.`,
      toastExistingKept: 'Purana baseline plan hi rakha gaya aur acknowledgement record ho gaya.',
      toastCleared: 'Saved data clear kar diya gaya.',
      toastAdverseDetected:
        'Ek material adverse event mila hai. Kripya Review notification par click karein.',
      toastPositiveUpdate:
        'Positive update: is simulated outcome mein feasibility behtar hui hai.',
      toastBalanceAdverse: 'Balance update ho gaya. Ek bada badlaav aapke review ke liye hai.',
      toastBalancePositive: 'Balance update ho gaya — feasibility mein positive sudhaar hua hai.',
      toastBalanceSaved: 'Manually update kiya gaya balance save ho gaya.',
      errConfirmBaselineFirst: 'Simulation chalane se pehle baseline plan confirm karein.',
      errUnableScenario: 'Scenario simulation nahi chal paaya.',
      resetDialogTitle: 'Saved data reset karein?',
      resetDialogAria: 'Saved data reset karein',
      resetDialogBody:
        'Isse aapka profile, goal inputs, baseline plan history aur browser mein saved simulated events sab clear ho jayenge.',
      clearEverything: 'Sab clear karein',
      savedExitTitle: 'Progress save ho gayi',
      savedExitBody:
        'Aapke inputs is browser ke local storage mein save hain. Kabhi bhi wapas aakar wahin se shuru kar sakte hain.',
      resumePlanning: 'Planning phir se shuru karein',
      noActivePlanTitle: 'Abhi koi active plan nahi hai',
      noActivePlanBody:
        'Apna goal dashboard activate karne ke liye onboarding complete karein aur ek strategy confirm karein.',
      startPlanning: 'Planning shuru karein',
    },
    charts: {
      allocationAria: (s, d, e) => `Allocation: ${s}% Savings, ${d}% Debt, ${e}% Equity`,
      noProjectionYet: 'Abhi projection series available nahi hai.',
      baselineProjection: 'Baseline projection',
      simulatedPath: 'Simulated path',
      inflationAdjustedTarget: 'Inflation-adjusted target',
      projectionAria: 'Target ke comparison mein samay ke saath projected goal corpus',
      reviewRequiredBar:
        'REVIEW_REQUIRED — zero essential expenses confirm hue hain; automatic emergency-fund score skip kiya gaya.',
      emergencyNotCalculated: 'Emergency reserve abhi calculate nahi hua hai.',
      savedLabel: (amount) => `${amount} bachat hai`,
      ofTarget: (pct, req) => `${req} ka ${pct}`,
    },
    screen0: {
      title: 'Chaliye aapko jaante hain',
      subtitle:
        'Apne baare mein thodi jaankari dein taaki hum aapka goal plan aapke liye sahi bana sakein.',
      nameLabel: 'Naam',
      namePlaceholder: 'Aapka pehla naam',
      ageLabel: 'Umar (Age)',
      ageHelper: (min, max) => `Minimum age ${min} hai (upper limit configurable, abhi ${max}).`,
      employmentLabel: 'Kaam / Employment',
      employmentPlaceholder: 'Employment category chunein',
      employmentOtherLabel: 'Apna kaam batayein',
      employmentOtherPlaceholder: 'jaise Software developer',
      incomeLabel: 'Monthly take-home income',
      incomeHelper:
        'Onboarding poora karne ke liye aap ₹0 bhi daal sakte hain, par jab tak monthly income nahi hogi strategy generation paused rahega.',
      zeroIncomeNoteSuffix: 'Aap onboarding poora karke baad mein income update kar sakte hain.',
      stabilityLabel: 'Income stability',
      stabilityHelper: 'Aap is jawaab ko risk check ke dauraan review ya badal sakte hain.',
      privacyNote:
        'Hum PAN, Aadhaar, bank details ya brokerage credentials kabhi nahi maangte. Saara data sirf aapke browser mein local rehta hai.',
      errName: 'Kripya apna naam darj karein.',
      errAge: (min, max) => `Kripya ${min} se ${max} ke beech ek poori age darj karein.`,
      errEmployment: 'Kripya apni employment category chunein.',
      errEmploymentOther: 'Kripya apna employment type batayein.',
      errIncome: 'Kripya apni monthly take-home income darj karein (0 allowed hai).',
      errStability: 'Kripya batayein ki aapki income kitni predictable hai.',
      stabilityOptions: {
        very_predictable: {
          title: 'Stable',
          description: 'Meri income har mahine fixed aur predictable hai.',
        },
        mostly_predictable: {
          title: 'Variable',
          description: 'Meri income badalti rehti hai, par regularly aati hai.',
        },
        varies_significantly: {
          title: 'Uncertain',
          description: 'Meri income irregular hai ya abhi uncertain hai.',
        },
      },
    },
    screen1: {
      title: 'Aap kis cheez ke liye bacha rahe hain?',
      subtitle:
        'Apna goal set karein aur batayein kab tak poora karna hai. Hum tab tak uski estimated cost nikaal denge.',
      categoryLabel: 'Goal category',
      customCategoryLabel: 'Custom category',
      customCategoryPlaceholder: 'jaise Home setup',
      goalNameLabel: 'Goal ka naam',
      goalNamePlaceholder: 'jaise Motorcycle',
      currentCostLabel: 'Aaj ki estimated cost',
      currentCostHelper:
        'Aaj ki estimated keemat daalein — khud se inflation mat jodein. Humara financial engine future target calculate karta hai.',
      durationLabel: 'Target duration',
      durationHelper: 'Neeche di gayi paanch supported timelines mein se ek chunein.',
      errCategory: 'Kripya ek goal category chunein.',
      errCustomCategory: 'Kripya category ka naam daalein.',
      errName: 'Kripya apne goal ka naam daalein.',
      errCurrentCost: 'Kripya ₹0 se zyada ki estimated cost darj karein.',
      errDuration: 'Kripya supported goal timelines mein se ek chunein.',
      categories: {
        Vehicle: { title: 'Vehicle', helper: 'Bike ya car' },
        Travel: { title: 'Travel', helper: 'Domestic ya international trip' },
        Education: { title: 'Education', helper: 'Course ya higher studies' },
        Technology: { title: 'Technology', helper: 'Laptop ya phone' },
        Lifestyle: { title: 'Lifestyle', helper: 'Shaadi ya koi bada kharcha' },
        Custom: { title: 'Custom', helper: 'Koi aur short-term goal' },
      },
    },
    screen2: {
      title: 'Chaliye aapke finances samajhte hain',
      subtitle:
        'Isse humein pata chalega ki emergency paise ko chhue bina aap har mahine aaraam se kitna alag rakh sakte hain.',
      incomeLabel: 'Monthly take-home income',
      incomeHelper: 'Aapki basic profile se prefilled hai. Edit karne par shared profile update hogi.',
      expensesLabel: 'Monthly essential expenses',
      expensesHelper:
        'Ismein rent, khaana, bills, transport, EMIs aur baaki zaroori mahine ke kharche jodein.',
      zeroExpensesTitle: 'REVIEW_REQUIRED — Essential expenses ₹0 hain',
      zeroExpensesBody:
        'Jab tak aap ₹0 se zyada expenses na daalein ya ₹0 ko explicitly confirm na karein, strategy generation paused rahega. Confirm karne par hum emergency-fund check skip karenge, par REVIEW_REQUIRED flag bana rahega aur automatic risk score assign nahi hoga.',
      zeroExpensesCheckbox:
        'Main confirm karta/karti hoon ki mere monthly essential expenses ₹0 hain aur mujhe pata hai ki emergency-fund check skip hoga (REVIEW_REQUIRED bana rahega, koi automatic score nahi milega).',
      goalSavingsLabel: 'Is goal ke liye abhi ki savings',
      goalSavingsHelper: 'Sirf woh paisa daalein jo khaas is goal ke liye alag rakha hai.',
      goalInvestmentsLabel: 'Is goal ke liye abhi ke investments',
      goalInvestmentsOptional: 'Nahi hai to 0 daalein',
      goalInvestmentsHelper:
        'Sirf is goal ke liye rakhe investments ki aaj ki market value. Retirement funds mat jodein.',
      emergencyLabel: 'Abhi ki emergency savings',
      emergencyHelper:
        'Achanak aane wale kharchon ke liye alag savings. Ye paisa protected rehta hai aur goal mein count nahi hota.',
      maxContribLabel: 'Maximum monthly contribution capacity',
      maxContribHelper:
        'Har mahine is goal ke liye aap aaraam se maximum kitna alag rakh sakte hain?',
      zeroContribWarning:
        '₹0 monthly contribution ke saath aapka goal sirf existing savings aur expected returns par nirbhar karega, jisse ise poora karna mushkil ho sakta hai.',
      exceedsSurplusWarning: (surplus) =>
        `Aapka bataya gaya maximum contribution aapke monthly surplus (${surplus}) se zyada hai. Kripya is amount ko check karein. Aapki value wahi rakhi gayi hai, par affordable contribution strictly Ca = min(Cmax, max(0, I − E)) par cap hoga.`,
      efFloorTitle: 'Emergency Fund Floor',
      efFloorBody:
        'Aapki emergency savings ek protected reserve maani jaati hai. Hum ise aapke goal mein nahi ginenge aur na hi is goal ke liye invest karne ki salah denge.',
      efFloor3m: 'Very predictable income · 3 mahine ke essential expenses',
      efFloor4m: 'Mostly predictable income · 4 mahine ke essential expenses',
      efFloor6m: 'Varies significantly · 6 mahine ke essential expenses',
      livePreviewTitle: 'Live preview',
      monthlySurplusLabel: 'Monthly surplus',
      monthlySurplusSublabel: 'Income − essential expenses',
      affordableContribLabel: 'Affordable monthly contribution',
      affordableContribSublabel: 'min(declared max, max(0, surplus))',
      requiredReserveLabel: 'Zaroori emergency reserve',
      monthsCoverage: (m) => `${m} mahine ka coverage`,
      reserveShortfallLabel: 'Emergency reserve shortfall',
      errIncome: 'Kripya monthly take-home income darj karein (0 allowed hai).',
      errExpenses: 'Kripya apne monthly essential expenses darj karein.',
      errZeroExpenses:
        'Essential expenses ₹0 hain (REVIEW_REQUIRED). Kripya ise sahi karein ya neeche ₹0 ko explicitly confirm karein.',
      errGoalSavings: 'Is goal ke liye abhi ki savings darj karein (nahi hai to 0).',
      errGoalInvestments: 'Kripya 0 ya usse zyada amount darj karein.',
      errEmergency: 'Apni alag emergency savings ka balance darj karein (nahi hai to 0).',
      errMaxContribution:
        'Woh maximum monthly amount darj karein jo aap aaraam se alag rakh sakte hain (0 allowed hai).',
    },
    screen3: {
      title: 'Risk ke saath aapki comfort samajhte hain',
      subtitle:
        'Aapki income stability aur market utaar-chadhav ki comfort se hum sensible investment limits tay karte hain.',
      stabilityQuestion: 'Aapki monthly income kitni predictable hai?',
      stabilityHelper:
        'Aapki profile se prefilled hai. Ise badalne se emergency reserve requirement bhi update hogi.',
      preferenceQuestion: 'Invest karte waqt aapke liye kya zyada zaroori hai?',
      preferenceHelper:
        'Koi option pehle se selected nahi hai — woh chunein jo sach mein aapki comfort se match kare.',
      errStability: 'Kripya confirm karein ki aapki monthly income kitni predictable hai.',
      errPreference: 'Kripya chunein ki invest karte waqt aapke liye kya zyada zaroori hai.',
      stabilityChoices: {
        very_predictable: {
          title: 'Very predictable',
          description: 'Fixed monthly income jo lagataar samay par aati hai (3-mahine ka reserve target).',
        },
        mostly_predictable: {
          title: 'Mostly predictable',
          description: 'Regular income jo kuch mahino mein thodi badalti hai (4-mahine ka reserve target).',
        },
        varies_significantly: {
          title: 'Varies significantly',
          description: 'Irregular ya abhi uncertain cash flows (6-mahine ka reserve target).',
        },
      },
      riskPreferences: {
        protect: {
          title: 'Mera paisa safe rakhna',
          description: 'Mujhe stability pasand hai aur nuksaan se bachna hai, chahe growth dheemi ho.',
        },
        balance: {
          title: 'Safety aur growth ka balance',
          description: 'Sahi growth ki ummeed ke liye main thoda utaar-chadhav jhel sakta/sakti hoon.',
        },
        growth: {
          title: 'Zyada growth, chahe utaar-chadhav ho',
          description: 'Behtar growth ke chance ke liye main market ke ups and downs mein comfortable hoon.',
        },
      },
    },
    screen4: {
      title: 'Apni details review karein',
      subtitle:
        'Check kar lein ki sab sahi hai. Plan banane se pehle aap koi bhi section edit kar sakte hain.',
      zeroIncomeWarning:
        'Planning paused — investment strategy banane ke liye monthly income zaroori hai. Aap paused summary dekh sakte hain ya pehle apni income edit kar sakte hain.',
      zeroExpensesWarning:
        'REVIEW_REQUIRED bana hua hai: Aapne ₹0 monthly essential expenses confirm kiye hain. Emergency-fund check skip hoga aur koi automatic emergency-fund ya risk-capacity score assign nahi hoga.',
      basicProfileTitle: 'Basic profile',
      editProfile: 'Profile edit karein',
      goalDetailsTitle: 'Goal details',
      editGoal: 'Goal edit karein',
      financialPositionTitle: 'Financial position',
      editFinances: 'Finances edit karein',
      emergencyReserveTitle: 'Emergency reserve',
      riskProfileTitle: 'Risk profile',
      editRiskProfile: 'Risk profile edit karein',
      nameLabel: 'Naam',
      ageLabel: 'Umar (Age)',
      employmentLabel: 'Employment',
      incomeLabel: 'Monthly take-home income',
      stabilityLabel: 'Income stability',
      goalCategoryLabel: 'Goal category',
      goalNameLabel: 'Goal ka naam',
      currentCostLabel: 'Aaj ki estimated cost',
      targetDurationLabel: 'Target duration',
      expensesLabel: 'Monthly essential expenses',
      goalSavingsLabel: 'Existing goal savings',
      goalInvestmentsLabel: 'Existing goal investments',
      emergencySavingsLabel: 'Abhi ki emergency savings',
      declaredMaxLabel: 'Declared max monthly contribution',
      requiredReserveLabel: 'Zaroori reserve',
      reserveShortfallLabel: 'Reserve shortfall',
      emergencyExcludedNote:
        'Emergency savings protected hain aur strictly aapke goal corpus se alag rakhi jaati hain.',
      investmentPreferenceLabel: 'Investment preference',
      confirmCalculating: 'Aapka goal assessment ban raha hai...',
      confirmAndCalculate: 'Confirm aur Calculate karein',
    },
    screen5: {
      pausedTitle: 'Planning paused hai',
      monthlyIncomeRequired: 'Monthly income zaroori hai',
      zeroExpensesConfirmNeeded: 'REVIEW_REQUIRED — Essential expenses confirm karna zaroori hai',
      pausedExplanation:
        'Jab tak planning paused hai, koi risk score, investment allocation ya zero-allocation strategy generate nahi ki gayi hai. Aapka inflation-adjusted goal target aur abhi ki goal savings neeche safe rakhi gayi hain.',
      targetLabel: 'Inflation-adjusted goal target',
      targetPausedSublabel: (m, infPct) =>
        `${m} mahine · ${infPct}% p.a. assumed inflation · bina safety buffer ke`,
      currentCorpusLabel: 'Current goal corpus',
      protectedExcluded: 'Protected emergency savings alag rakhi gayi hain',
      updateMonthlyIncome: 'Monthly income update karein',
      reviewEssentialExpenses: 'Essential expenses check karein',
      backToReview: 'Review par wapas jayein',
      title: 'Dekhiye aapka goal kitna achievable hai',
      subtitle:
        'Aapke goal, abhi ki savings aur monthly contribution capacity ke base par — aapki permitted risk limit ke andar Goal Achievement se calculate kiya gaya.',
      zeroExpensesNotice: (score) =>
        `REVIEW_REQUIRED bana hua hai: Essential expenses ₹0 confirm kiye gaye hain, isliye emergency-fund component bina automatic emergency-fund ya composite risk-capacity score ke skip kiya gaya. Permitted risk sirf aapki risk preference aur goal duration dikhata hai (${score}).`,
      kpiTargetLabel: 'Inflation-adjusted target',
      kpiTargetSub: (infPct) => `Bina safety buffer · ${infPct} p.a.`,
      kpiCorpusLabel: 'Current goal corpus',
      kpiCorpusSub: 'Emergency savings excluded',
      kpiProjectedLabel: 'Projected goal value',
      kpiProjectedSub: (retPct) => `Goal Achievement · ${retPct} p.a.`,
      kpiFundedRatioLabel: 'Funded ratio',
      kpiFundedRatioSub: 'Target ka deterministic hissa (probability nahi)',
      feasibilityStatusLabel: 'Feasibility status',
      permittedAdjustmentsTitle: 'Allowed badlaav jo gap poora kar sakte hain',
      contribComparisonTitle: 'Contribution comparison',
      reqContribLabel: 'Zaroori monthly contribution',
      reqContribSub: (retPct) => `Goal Achievement ke tahat (${retPct} p.a.)`,
      affordableContribLabel: 'Affordable monthly contribution',
      affordableContribSub: (status) =>
        `Strict cap: min(declared max, max(0, surplus)) · ${status}`,
      projectedShortfallLabel: 'Projected funding shortfall',
      noShortfall: '₹0 (Koi kami nahi)',
      projectedSurplusLabel: 'Target se upar projected surplus',
      exceedsDeclaredWarning: (surplus, affordable) =>
        `Aapka declared maximum aapke monthly surplus (${surplus}) se zyada hai, isliye calculations ${affordable}/mahina par cap kiye gaye hain.`,
      benchmarksTitle: 'Single-asset reference benchmarks',
      savingsOnly: (pct, amt) => `Sirf Savings (${pct}): ${amt}/mo`,
      debtOnly: (pct, amt) => `Sirf Debt (${pct}): ${amt}/mo`,
      equityOnly: (pct, amt) => `Sirf Equity (${pct}): ${amt}/mo`,
      protectedReserveTitle: 'Protected emergency reserve',
      requiredReserveLabel: 'Zaroori reserve',
      monthsEssential: (m) => `${m} mahine ke essential expenses`,
      currentEmergencyLabel: 'Abhi ki emergency savings',
      reserveShortfallLabel: 'Emergency reserve shortfall',
      assumptionsTitle: 'Mukhya modelling assumptions',
      assumptionsBody: (s, d, e, inf) =>
        `Projections deterministic expected annual effective returns (Savings ${s}, Debt ${d}, Equity ${e}) aur ${inf} annual goal inflation use karte hain, month-end contributions aur bina safety buffer ke. Ye illustrative estimates hain, guarantees nahi, aur funded ratio success probability nahi hai.`,
      editInputs: 'Inputs edit karein',
      continueToStrategies: 'Strategies par aage badhein',
    },
    screen6: {
      unavailableTitle: 'Strategies available nahi hain',
      backToFeasibility: 'Feasibility par wapas jayein',
      title: 'Chunein ki aap apne goal tak kaise pahunchna chahte hain',
      subtitle:
        'Target poora karne wali strategy ko investment risk kam rakhne wali strategy ke saath compare karein.',
      selectorAria: 'Investment strategy selector',
      proposedAltLabel: 'Chuna gaya alternative mix (sirf proposed)',
      strategyALabel: 'Strategy A · Proposed selection',
      strategyBLabel: 'Strategy B · Proposed selection',
      projectedMetricsTitle: 'Projected metrics (deterministic estimate)',
      targetGoalAmount: 'Target goal amount',
      projectedGoalCorpus: 'Projected goal corpus',
      fundedRatio: 'Funded ratio',
      notProbability: 'Ye success probability nahi hai',
      projectedShortfall: 'Projected funding shortfall',
      projectedSurplus: 'Projected surplus',
      reqMonthlyContrib: 'Zaroori monthly contribution',
      currentAffordableContrib: 'Abhi ka affordable contribution',
      expectedAnnualReturn: 'Expected annual return (blended)',
      riskScoreVsLimit: 'Portfolio risk score vs limit',
      reviewRequiredCapOnly: 'REVIEW_REQUIRED (sirf tolerance aur duration cap)',
      maxPermittedRisk: 'Max permitted risk score',
      previewOnlyNote:
        'Strategies badalne se sirf preview dikhta hai — jab tak aap agli screen par confirm na karein, plan activate nahi hota.',
      sideBySideTitle: 'Side-by-side comparison',
      colStrategy: 'Strategy',
      colAllocation: 'Allocation (S / D / E)',
      colRiskScore: 'Risk score',
      colProjectedCorpus: 'Projected corpus',
      colFundedRatio: 'Funded ratio',
      tradeoffSummary: (amount, moreOrLess, riskDiff) =>
        `Goal Achievement, Risk Minimisation ke muqable ${amount} ${moreOrLess === 'more' ? 'zyada' : 'kam'} project karta hai, aur proxy risk score mein ${riskDiff} points ka farq hai.`,
      hideAlternatives: 'Alternatives chhupayein',
      exploreAlternatives: 'Alternatives dekhein',
      otherEligibleTitle: 'Baaki eligible engine allocations',
      allMixesLimit: (limit) => `Saare mixes permitted risk ≤ ${limit} ke andar hain`,
      noAdditionalMixes:
        'Aapki current permitted risk limit ke andar koi aur alag allocation available nahi hai.',
      colMix: 'Mix (S / D / E)',
      colRisk: 'Risk',
      colExpectedReturn: 'Expected return',
      colAction: 'Action',
      selected: 'Selected',
      preview: 'Preview',
      selectStrategy: 'Yeh strategy chunein',
    },
    screen7: {
      noPlanTitle: 'Abhi koi plan tayyar nahi hai',
      noPlanBody: 'Kripya pehle apni goal feasibility review karein.',
      title: 'Aapka goal plan tayyar hai',
      subtitle:
        'Plan activate karne se pehle apna contribution aur investment allocation review kar lein. Koi asli investment transaction nahi hoti.',
      goalSummaryTitle: 'Goal summary',
      goalNameLabel: 'Goal ka naam',
      targetLabel: 'Inflation-adjusted target',
      goalDurationLabel: 'Goal duration',
      selectedStrategyTitle: 'Chuni gayi strategy',
      contributionPlanTitle: 'Contribution plan',
      recommendedMonthlyLabel: 'Recommended monthly contribution',
      affordableMonthlyLabel: 'Aapka affordable monthly contribution',
      differenceLabel: 'Farq (Difference)',
      shortPerMonth: (amt) => `${amt} har mahine kam`,
      belowYourLimit: (amt) => `Aapki limit se ${amt} neeche`,
      investmentAllocationTitle: 'Investment allocation',
      projectedOutcomeTitle: 'Projected outcome',
      projectedGoalValue: 'Projected goal value',
      projectedShortfall: 'Projected shortfall',
      projectedSurplus: 'Projected surplus',
      fundedRatio: 'Funded ratio',
      fundedRatioSub: 'Target ka deterministic hissa (probability nahi)',
      protectedReserveTitle: 'Protected emergency reserve',
      requiredReserve: 'Zaroori reserve',
      currentReserve: 'Abhi ka reserve',
      shortfall: 'Shortfall',
      emergencyProtectedNote: 'Emergency savings protected rehti hain aur goal funds se alag hain.',
      risksTitle: 'Risks aur assumptions',
      risksBody: (s, d, e, inf) =>
        `Expected returns (Savings ${s}, Debt ${d}, Equity ${e}) aur ${inf} goal inflation sirf illustrative assumptions hain, guarantees nahi. Confirm karne se ek versioned baseline plan aapke browser mein locally save hoga, bina kisi real order ke.`,
      editPlan: 'Plan edit karein',
      confirmPlan: 'Plan Confirm karein',
    },
    screen8: {
      title: 'Aapka goal dashboard',
      planVersion: (v) => `Plan v${v}`,
      sourceManual: 'Manually update kiya gaya balance',
      sourceSimulated: 'Simulated portfolio value',
      sourceUserEntered: 'Aapka daala hua starting corpus',
      comparisonAria: 'Strategy comparison view',
      dismissUpdate: 'Update band karein',
      reassessmentNeeded: (title) => `Reassessment zaroori hai — ${title}`,
      reviewNotification: 'Notification dekhein',
      kpiTarget: 'Goal target',
      kpiCorpus: 'Current goal corpus',
      achievedSoFar: (pct) => `Ab tak ${pct} poora`,
      kpiProjected: 'Projected completion',
      fundedRatioInline: (pct) => `Funded ratio ${pct}`,
      kpiContribution: 'Monthly contribution',
      activePrefix: (label) => `Active: ${label}`,
      btnSimulate: 'Badlaav simulate karein',
      btnUpdateContribution: 'Contribution update karein',
      btnUpdateBalance: 'Balance update karein',
      btnViewAllocation: 'Allocation dekhein',
      simTitle: 'Badlaav simulate karein (synthetic aur hypothetical)',
      simSubtitle:
        'Results aapke active baseline plan se alag dikhaye jaate hain. Mahine 25–36 hamesha baseline assumptions par laut jaate hain.',
      returnToBaseline: 'Baseline view par wapas',
      syntheticScenarioLabel: 'Synthetic scenario',
      disabledOptionSuffix: ' (Disabled — upper bound configure nahi hai)',
      whatIfTimeline: 'What-if timeline',
      supportedPresets: 'Sirf supported presets: 6, 12, 18, 24 ya 36 mahine.',
      whatIfContribution: 'What-if monthly contribution',
      activePlanUses: (amt) => `Active plan ${amt}/mahina use kar raha hai.`,
      testActiveBlend: (mix) => `Mera active allocation blend test karein (${mix})`,
      useNormalFeed:
        'Normal_Feed synthetic demo path use karein (5.50% CAGR; 10% expected baseline se alag)',
      m14DisabledNote:
        'M14 (Rate-hike cycle) tab tak disabled rahega jab tak upper rate-change bound configure na ho.',
      runSimulation: 'Simulation chalayein',
      simOutcomeBanner: 'Simulated outcome — isse active baseline nahi badalta',
      simCorpus: 'Simulated corpus',
      diffVsBaseline: 'Baseline se farq',
      simTarget: 'Simulated target',
      simFundedRatio: 'Simulated funded ratio',
      contribTitle: 'Monthly contribution update karein',
      contribSubtitle:
        'Aapka declared maximum contribution update karta hai aur strictly Ca = min(Cmax, max(0, I − E)) ke andar recalculate karta hai.',
      newContribLabel: 'Nayi monthly contribution limit',
      contribUpdatedMsg: 'Contribution update ho gaya aur plan recalculate ho gaya.',
      saveContribution: 'Contribution save karein',
      balanceTitle: 'Manually update kiya gaya balance',
      balanceSubtitle:
        'Apna updated goal-specific balance daalein (emergency savings chhod kar). Values ko clearly manually updated dikhaya jaata hai — GoalEngine kisi bank ya broker se connected nahi hai.',
      updatedBalanceLabel: 'Updated goal balance',
      lastManuallyUpdated: (ts) => `Aakhiri baar manually update: ${ts}`,
      updateBalanceBtn: 'Balance update aur reassess karein',
      allocationTitle: 'Active allocation aur assumptions',
      expectedReturnsSummary: (s, d, e) =>
        `Expected annual returns: Savings ${s}% · Debt ${d}% · Equity ${e}%`,
      inflationAssumptionsSummary: (inf) =>
        `Goal inflation: ${inf}% p.a. · Bina safety buffer · Deterministic expected-value model`,
      trajectoryTitle: 'Goal projection trajectory',
      overlaying: (label) => `Overlay: ${label}`,
      activeBaselinePlan: 'Active baseline plan',
      comparisonView: (matches) =>
        `Comparison view (${matches ? 'active plan se match karta hai' : 'alternative — active nahi hai'})`,
      projectedCorpusLabel: 'Projected corpus',
      fundedRatioLabel: 'Funded ratio',
      riskScoreLabel: 'Risk score',
      emergencyReserveTitle: 'Emergency reserve',
      historyTitle: 'Baseline plan history',
      colVersion: 'Version',
      colStrategy: 'Strategy',
      colAllocation: 'Allocation',
      colContribution: 'Contribution',
      colProjected: 'Projected',
      colNote: 'Note',
    },
    screen9: {
      noAlertsTitle: 'Koi pending alert nahi hai',
      noAlertsBody: 'Abhi kisi material adverse event ke liye reassessment zaroori nahi hai.',
      backToDashboard: 'Dashboard par wapas jayein',
      sourceSimulated: 'Simulated event · Reassessment zaroori hai',
      sourceManual: 'Manually updated balance · Reassessment zaroori hai',
      whyMattersTitle: 'Yeh aapke goal ke liye kyun zaroori hai',
      feasibilityStatus: 'Feasibility status',
      targetLabel: 'Inflation-adjusted target',
      projectedGoalValue: 'Projected goal value',
      projectedShortfall: 'Projected shortfall',
      materialityThreshold: 'Materiality threshold',
      materialityThresholdSub: 'Inflation-adjusted goal target ka 5% (configurable)',
      notModifiedNote:
        'Aapka active baseline plan automatically change nahi hua hai. Decision se pehle recalculated options dekhne ke liye Impact review karein par click karein.',
      reviewImpact: 'Impact review karein',
    },
    screen10: {
      noPendingTitle: 'Koi revision pending nahi hai',
      noPendingBody:
        'Apna plan monitor karne ya naya scenario chalane ke liye dashboard par wapas jayein.',
      backToDashboard: 'Dashboard par wapas jayein',
      title: 'Aapke plan ko adjustment ki zaroorat ho sakti hai',
      subtitle:
        'Dekhiye haal ke badlaav ka aapke goal par kya asar padta hai aur aap aage kya kar sakte hain.',
      whatChangedTitle: 'Kya badla hai',
      sourceLabel: 'Source',
      sourceSimulated: 'Simulated scenario (illustrative, live market data nahi hai)',
      sourceManual: 'Manually update kiya gaya goal balance',
      comparisonTitle: 'Purana banaam revised outcome',
      colMetric: 'Metric',
      colOriginal: (v) => `Original baseline (v${v})`,
      colUnchanged: 'Agar nahi badla',
      colProposed: 'Proposed revision',
      metricProjected: 'Projected goal value',
      metricShortfall: 'Funding shortfall',
      metricContribution: 'Monthly contribution',
      metricAllocation: 'Allocation (S / D / E)',
      selectedAltTag: 'Chuna gaya alternative adjustment',
      proposedTag: 'Proposed adjustment',
      fundedRatioInline: (pct) => `Funded ratio ${pct}`,
      riskScoreInline: (score) => `Risk score ${score}`,
      hideAlternatives: 'Alternatives chhupayein',
      exploreAlternatives: 'Alternatives dekhein',
      keepExisting: 'Purana Plan Rakhein',
      acceptRevised: 'Revised Plan Accept karein',
    },
    gemini: {
      ariaLabel: 'Ask Gemini assistant',
      title: 'Ask Gemini',
      subtitle: 'Deterministic engine outputs samjhata hai · Active plan kabhi nahi badalta',
      closeAria: 'Assistant band karein',
      privacyNote:
        'Aapke sawaal sirf aapke current goal summary aur engine outputs ke saath bheje jaate hain. Koi bank ya personal identity credentials nahi liye ya bheje jaate.',
      suggestedQuestions: 'Suggested sawaal',
      loadingTitle: 'Jawaab taiyaar ho raha hai...',
      loadingSubtitle:
        'Aapke sawaal ko approved deterministic engine values ke saath check kiya ja raha hai.',
      questionPrefix: 'Sawaal',
      assumptionsUsed: 'Use kiye gaye assumptions',
      limitations: 'Limitations',
      hypotheticalTag: 'Hypothetical scenario result — yeh aapka active plan nahi hai',
      projectedCorpus: 'Projected corpus',
      goalTarget: 'Goal target',
      fundedRatio: 'Funded ratio',
      feasibility: 'Feasibility',
      engineComputedNote:
        'GoalEngine ke deterministic engine se calculate kiya gaya hai. Active plan badalne ke liye main screen par aapki approval zaroori hai.',
      inputAria: 'Apne goal plan ke baare mein sawaal poochhein',
      inputPlaceholder: 'Apne plan ke baare mein poochhein ya koi what-if test karein...',
      sendAria: 'Sawaal bhejein',
      fallbackError: 'Explanation service abhi temporarily unavailable hai.',
      suggestedPrompts: {
        screen_5: [
          'Mera goal abhi achievable hai ya nahi, aur kyun?',
          'Mujhe har mahine kitna aur save karna padega?',
          'Agar main timeline 36 mahine kar doon to kya hoga?',
          'Mera emergency reserve samjhaiye.',
        ],
        screen_6: [
          'Yeh allocation kyun recommend hua hai?',
          'Goal Achievement aur Risk Minimisation ko compare karein.',
          'Mera equity exposure yahan kyun capped hai?',
          'Agar main ₹1,000 har mahine aur save karoon to kya hoga?',
        ],
        screen_8: [
          'Agar mahina 18 par equity market 15% gir jaaye to kya hoga?',
          'Agar main timeline 36 mahine kar doon to kya hoga?',
          'Mere active plan aur alternative strategy ko compare karein.',
          'Mere goal poora hone ki probability kitni hai?',
        ],
        screen_9: [
          'Is event ne reassessment kyun trigger kiya?',
          'Mera projected shortfall kitna badla?',
          'Batayein ki yeh data simulated hai ya real.',
        ],
        screen_10: [
          'Mera original projection kyun badal gaya?',
          'Naya plan accept karne aur purana rakhne ke trade-offs samjhaiye.',
          'Agar main apna purana plan hi rakhoon to kya hoga?',
        ],
        default: [
          'Samjhaiye ki GoalEngine mera target kaise calculate karta hai.',
          'Emergency savings ko alag kyun rakha jaata hai?',
        ],
      },
    },
  },
};

/* ---------------- Dynamic Engine / Domain Text Localisation Helpers ---------------- */

export function translateEmployment(cat: EmploymentCategory | '', lang: Language): string {
  if (!cat) return TRANSLATIONS[lang].common.notSet;
  if (lang === 'en') return cat;
  const map: Record<EmploymentCategory, string> = {
    Student: 'Student',
    Salaried: 'Salaried (Naukri)',
    'Self-employed': 'Self-employed',
    'Business owner': 'Business owner',
    'Freelancer / Gig worker': 'Freelancer / Gig worker',
    Other: 'Other (Anya)',
  };
  return map[cat] ?? cat;
}

export function translateGoalCategory(cat: GoalCategory | '', lang: Language): string {
  if (!cat) return '—';
  return TRANSLATIONS[lang].screen1.categories[cat]?.title ?? cat;
}

export function translateStability(
  stability: IncomeStabilityCanonical | null,
  lang: Language,
): string {
  if (!stability) return TRANSLATIONS[lang].common.notSelected;
  if (lang === 'en') {
    const map: Record<IncomeStabilityCanonical, string> = {
      very_predictable: 'Very predictable',
      mostly_predictable: 'Mostly predictable',
      varies_significantly: 'Varies significantly',
    };
    return map[stability];
  }
  const map: Record<IncomeStabilityCanonical, string> = {
    very_predictable: 'Very predictable (Fixed)',
    mostly_predictable: 'Mostly predictable (Thoda badalta hai)',
    varies_significantly: 'Varies significantly (Uncertain)',
  };
  return map[stability];
}

export function translateRiskPreference(pref: RiskPreference | null, lang: Language): string {
  if (!pref) return TRANSLATIONS[lang].common.notSelected;
  return TRANSLATIONS[lang].screen3.riskPreferences[pref]?.title ?? pref;
}

export function translateFeasibilityStatus(
  status: FeasibilityStatus | null | undefined,
  lang: Language,
): string {
  if (!status) return '—';
  if (lang === 'en') return status;
  const map: Record<FeasibilityStatus, string> = {
    Achievable: 'Achievable (Poora ho sakta hai)',
    'Needs adjustment': 'Needs adjustment (Thoda badlaav chahiye)',
    'Currently unfeasible': 'Currently unfeasible (Abhi mushkil hai)',
  };
  return map[status] ?? status;
}

export function translateAffordabilityStatus(status: string, lang: Language): string {
  if (lang === 'en') return status;
  const map: Record<string, string> = {
    'Within stated capacity': 'Aapki batayi capacity ke andar',
    'Capped by monthly surplus': 'Monthly surplus par capped',
    'No monthly surplus': 'Koi monthly surplus nahi',
    'Pending expenses input': 'Expenses input baaki hai',
  };
  return map[status] ?? status;
}

export function translatePauseMessage(
  reason: 'ZERO_INCOME' | 'ZERO_EXPENSES_UNCONFIRMED' | null,
  fallback: string | null,
  lang: Language,
): string {
  if (lang === 'en') return fallback ?? '';
  if (reason === 'ZERO_INCOME') {
    return 'Planning paused hai — investment strategy banane ke liye monthly income zaroori hai.';
  }
  if (reason === 'ZERO_EXPENSES_UNCONFIRMED') {
    return 'Essential expenses ₹0 hain (REVIEW_REQUIRED). Aage badhne ke liye apne essential expenses daalein ya ₹0 ko explicitly confirm karein.';
  }
  return fallback ?? '';
}

export function translateEmergencyMessage(
  statusFlag: 'OK' | 'SHORTFALL' | 'REVIEW_REQUIRED' | 'PENDING',
  confirmedZeroExpenses: boolean,
  fallback: string,
  lang: Language,
): string {
  if (lang === 'en') return fallback;
  switch (statusFlag) {
    case 'PENDING':
      return 'Apna reserve calculate karne ke liye essential expenses, emergency savings aur income stability poori karein.';
    case 'REVIEW_REQUIRED':
      return confirmedZeroExpenses
        ? 'Zero essential expenses confirm kiye gaye hain. Emergency-fund check REVIEW_REQUIRED ke saath skip kiya gaya hai; koi automatic emergency score assign nahi hua.'
        : 'Essential expenses ₹0 hain (REVIEW_REQUIRED). Aage badhne se pehle apne essential expenses sahi karein ya zero essential expenses confirm karein.';
    case 'SHORTFALL':
      return 'Aapki emergency savings recommended protected reserve se kam hain. Ye paisa aapke goal corpus se alag rakha jaata hai.';
    case 'OK':
      return 'Aapka protected emergency reserve aapki income stability ke hisaab se target coverage poora karta hai.';
  }
}

export function translateFeasibilityReason(
  status: FeasibilityStatus | null,
  selectedLabel: string,
  durationMonths: number,
  fallback: string,
  lang: Language,
): string {
  if (lang === 'en' || !status) return fallback;
  if (status === 'Achievable') {
    return `${selectedLabel} aur aapke current monthly contribution ke saath, projected corpus ${durationMonths} mahine mein inflation-adjusted target tak pahunch jaata hai.`;
  }
  if (status === 'Needs adjustment') {
    return 'Aapka current plan target se thoda kam pad raha hai, par aapki risk aur affordable contribution limits ke andar kam se kam ek permitted badlaav is gap ko poora kar sakta hai.';
  }
  return 'Aapki permitted risk limit, allowed timelines (36 mahine tak) aur declared affordable contribution limit ke andar ye goal poora nahi ho sakta. Isse zyada monthly contribution ya revised goal cost zaroori ho sakti hai.';
}

export function translateAdjustment(
  adj: PermittedAdjustment,
  durationMonths: number,
  lang: Language,
): { title: string; detail: string } {
  if (lang === 'en') return { title: adj.title, detail: adj.detail };
  if (adj.type === 'extend_duration' && adj.newDurationMonths) {
    const contribMatch = adj.detail.match(/at ([0-9,]+) for/);
    const targetMatch = adj.detail.match(/target of ₹([0-9,]+)/);
    return {
      title: `Timeline ${adj.newDurationMonths} mahine tak badhayein`,
      detail: `Apna monthly contribution ₹${contribMatch?.[1] ?? '—'} par ${adj.newDurationMonths} mahine tak rakhne se ₹${targetMatch?.[1] ?? '—'} ka adjusted target poora ho jaata hai.`,
    };
  }
  if (adj.type === 'switch_to_goal_achievement') {
    const mixMatch = adj.detail.match(/\(([^)]+)\)/);
    return {
      title: 'Goal Achievement strategy par switch karein',
      detail: `Aapki permitted risk limit ke andar Goal Achievement (${mixMatch?.[1] ?? ''}) par jaane se gap poora ho jaata hai.`,
    };
  }
  if (adj.type === 'increase_contribution' && adj.newMonthlyContribution !== undefined) {
    return {
      title: 'Apni affordable limit ke andar monthly contribution badhayein',
      detail: `Apna contribution affordable limit (${formatINR(adj.newMonthlyContribution)}/mahina) tak badhane se ${durationMonths} mahine ke andar gap poora ho jaata hai.`,
    };
  }
  return { title: adj.title, detail: adj.detail };
}

export function translateStrategyDescription(
  strat: StrategyResult,
  lang: Language,
): { label: string; description: string } {
  if (lang === 'en') return { label: strat.label, description: strat.description };
  if (strat.label.startsWith('Alternative ')) {
    const num = strat.label.replace('Alternative ', '');
    return {
      label: `Alternative ${num}`,
      description: `${strat.allocation.savingsPct}% Savings · ${strat.allocation.debtPct}% Debt · ${strat.allocation.equityPct}% Equity (risk ${strat.riskScore.toFixed(1)})`,
    };
  }
  if (strat.label.startsWith('Raise contribution to ')) {
    const amt = strat.label.replace('Raise contribution to ', '').replace('/mo', '');
    return {
      label: `Contribution badha kar ${amt}/mahina karein`,
      description: 'Goal Achievement ke saath aapki declared affordable contribution limit use karta hai.',
    };
  }
  if (strat.label === 'Switch to Goal Achievement') {
    return {
      label: 'Goal Achievement par switch karein',
      description: `Aapki permitted risk ke andar ${strat.allocation.savingsPct}%/${strat.allocation.debtPct}%/${strat.allocation.equityPct}%.`,
    };
  }
  if (strat.label.startsWith('Extend timeline to ')) {
    const m = strat.label.match(/\d+/)?.[0] ?? '';
    return {
      label: `Timeline badha kar ${m} mahine karein`,
      description: `${m} mahine par ${formatINR(strat.targetAmount)} target with ${strat.allocation.savingsPct}%/${strat.allocation.debtPct}%/${strat.allocation.equityPct}%.`,
    };
  }
  if (strat.strategyType === 'goal_achievement') {
    return {
      label: 'Goal Achievement',
      description:
        'Configured 5% allocation grid use karke aapki permitted risk limit ke andar projected goal value maximise karta hai.',
    };
  }
  if (strat.strategyType === 'risk_minimisation') {
    const reached = strat.meetsThreshold;
    return {
      label: 'Risk Minimisation',
      description: reached
        ? 'Lowest-risk mix jo kam se kam 95% deterministic funded-ratio proxy tak pahunchta hai.'
        : 'Koi eligible mix 95% funded-ratio proxy tak nahi pahuncha, isliye lowest-risk eligible mix chuna gaya hai.',
    };
  }
  return { label: strat.label, description: strat.description };
}

const SCENARIO_HINGLISH: Record<string, { name: string; description: string; disabledReason?: string }> = {
  N00: {
    name: 'Normal baseline',
    description:
      'Bina kisi synthetic event ke baseline expected-return assumptions (3% savings, 7% debt, 10% equity, 5% inflation) use karta hai.',
  },
  S01: {
    name: 'Equity correction',
    description: 'Mahina 18 par equity sleeve growth factor par ek mahine ka −15% shock lagta hai.',
  },
  S02: {
    name: 'Strong rally',
    description: 'Mahine 1–12 mein constant compounded monthly rate par cumulative +25% equity movement.',
  },
  S03: {
    name: 'Inflation shock',
    description:
      'Annual goal inflation mahine 1–12 mein 10% aur mahine 13–24 mein 5% hota hai; mahine 25–36 baseline 5% rehte hain.',
  },
  S04: {
    name: 'Interest-rate cut',
    description:
      'Mahine 7–24 mein annual savings aur debt return assumptions 0.50 percentage points kam hote hain (zero floor); mahine 25–36 baseline par laut jaate hain.',
  },
  S05: {
    name: 'Income disruption',
    description:
      'Mahine 13–14 mein zero income aur zero naye contributions simulate karta hai, phir mahina 15 mein normal income wapas aati hai.',
  },
  S06: {
    name: 'Income increase',
    description:
      'Mahine 13–24 mein monthly take-home income 20% badhti hai; mahine 25–36 baseline par laut jaate hain. Contribution strictly comfort limit ke andar rehta hai.',
  },
  M07: {
    name: 'Routine pullback',
    description: 'Mahina 6 par equity sleeve growth factor par ek mahine ka −5% shock.',
  },
  M08: {
    name: 'Standard correction',
    description: 'Mahina 12 par equity sleeve growth factor par ek mahine ka −10% shock.',
  },
  M09: {
    name: 'Deep correction stress',
    description: 'Mahina 18 par equity sleeve par ek tez hypothetical −18% shock.',
  },
  M10: {
    name: 'V-shaped recovery',
    description: 'Mahina 8 par −12% aur mahina 14 par +13.64% equity shock, compounded basis par drop ko reverse karta hai.',
  },
  M11: {
    name: 'Sideways equity market',
    description:
      'Mahine 1–24 mein equity monthly return 0% rehta hai jabki savings aur debt baseline kamate hain; mahine 25–36 baseline par laut jaate hain.',
  },
  M12: {
    name: 'Slow grind down',
    description: 'Equity sleeve par mahina 10 mein −4.08% aur mahina 11 mein −4.08% (~−8.0% compounded) lagta hai.',
  },
  M13: {
    name: 'Sharp one-month rebound',
    description: 'Mahina 12 par equity sleeve growth factor par ek mahine ka +13% rebound.',
  },
  M14: {
    name: 'Rate-hike cycle',
    description:
      'Disabled jab tak upper rate-change bound configure na ho. Pehle mahine 7–24 mein +0.75pp savings/debt accrual model karta tha.',
    disabledReason: 'Disabled hai kyunki upper rate-change bound abhi configure nahi hua hai.',
  },
  M15: {
    name: 'Fall near goal date',
    description: 'Mahina 23 par equity sleeve growth factor par ek mahine ka −15% shock.',
  },
  M16: {
    name: 'Combined inflation & income shock',
    description:
      'S03 inflation (10% mahine 1–12, 5% mahine 13–24, uske baad baseline) ko S05 ke mahine 13–14 income/contribution pause ke saath jodta hai.',
  },
};

export function translateScenario(
  sc: ScenarioDefinition,
  lang: Language,
): { name: string; description: string; disabledReason?: string } {
  if (lang === 'en') {
    return { name: sc.name, description: sc.description, disabledReason: sc.disabledReason };
  }
  const h = SCENARIO_HINGLISH[sc.id];
  return h ?? { name: sc.name, description: sc.description, disabledReason: sc.disabledReason };
}

export function translateScenarioLabel(id: string | undefined, fallback: string, lang: Language): string {
  if (lang === 'en') return fallback;
  if (id && SCENARIO_HINGLISH[id]) {
    return `${id}: ${SCENARIO_HINGLISH[id].name}`;
  }
  if (fallback === 'Custom what-if scenario') return 'Custom what-if scenario';
  if (fallback === 'Manually updated goal balance') return 'Manually update kiya gaya goal balance';
  return fallback;
}

export function translateScenarioSource(sourceLabel: string, lang: Language): string {
  if (lang === 'en') return sourceLabel;
  if (sourceLabel === 'Synthetic Normal_Feed demo path') return 'Synthetic Normal_Feed demo path';
  if (sourceLabel === 'Simulated scenario (illustrative, not live market data)') {
    return 'Simulated scenario (sirf illustrative, live market data nahi hai)';
  }
  if (sourceLabel === 'Manually updated balance') return 'Manually update kiya gaya balance';
  return sourceLabel;
}

export function translateScenarioNote(note: string, lang: Language): string {
  if (lang === 'en') return note;
  if (note === 'Months 25–36 automatically revert to baseline assumptions.') {
    return 'Mahine 25–36 automatically baseline assumptions par laut jaate hain.';
  }
  if (note.startsWith('Normal_Feed is a separate synthetic demonstration path')) {
    return 'Normal_Feed ek alag synthetic demo path hai (24 ticks mein 5.50% annualised), ye 10% expected equity return assumption nahi hai.';
  }
  if (note.startsWith('Your active equity allocation is 0%')) {
    return 'Aapka active equity allocation 0% hai, isliye equity-only shocks ka koi seedha asar nahi hota.';
  }
  if (note.startsWith('No contribution made in month(s) ')) {
    const months = note.replace('No contribution made in month(s) ', '').split('.')[0];
    return `Mahina ${months} mein koi contribution nahi hua. Emergency savings nahi nikali gayi.`;
  }
  if (note.startsWith('Drifting sleeves are modelled without automatic rebalancing')) {
    return 'Drifting sleeves bina automatic rebalancing ke model hoti hain; naye month-end contributions original target weights follow karte hain.';
  }
  if (note.startsWith('Based on manually updated goal balance')) {
    return 'Manually update kiye gaye goal balance par based hai. Emergency savings alag hi rehti hain.';
  }
  return note;
}

export function translateEventCopy(evt: ReassessmentEvent, lang: Language): {
  title: string;
  description: string;
  whyItMatters: string;
} {
  if (lang === 'en') {
    return {
      title: evt.title,
      description: evt.description,
      whyItMatters: evt.whyItMatters,
    };
  }
  const sc = evt.scenarioId ? SCENARIO_HINGLISH[evt.scenarioId] : undefined;
  const title = sc
    ? `${sc.name} se aapke plan par asar pada`
    : 'Updated balance se aapke plan par asar pada';
  const description = sc
    ? sc.description
    : 'Aapke manually update kiye gaye goal balance ne projected outcome ko kaafi badal diya hai.';
  const reasons = evt.triggerReasons.map((r) => {
    if (r.startsWith('Feasibility changed from ')) {
      const m = r.match(/from (.+) to (.+)\./);
      if (m) {
        const from = translateFeasibilityStatus(m[1] as FeasibilityStatus, lang);
        const to = translateFeasibilityStatus(m[2] as FeasibilityStatus, lang);
        return `Feasibility ${from} se badal kar ${to} ho gayi.`;
      }
    }
    if (r.startsWith('Projected goal value now falls below')) {
      return 'Projected goal value ab inflation-adjusted target se neeche aa gayi hai.';
    }
    if (r.startsWith('Shortfall increased by at least ')) {
      const amt = r.match(/\(₹([0-9,]+)\)/)?.[1] ?? '';
      return `Shortfall goal target ke kam se kam 5% (₹${amt}) se badh gaya hai.`;
    }
    return r;
  });
  return { title, description, whyItMatters: reasons.join(' ') };
}

export function translateBaselineNote(note: string, lang: Language): string {
  if (lang === 'en') return note;
  if (note === 'Updated declared contribution limit') return 'Declared contribution limit update ki gayi';
  if (note.startsWith('Confirmed alternative (')) {
    const inner = note.slice('Confirmed alternative ('.length, -1);
    return `Alternative confirm hua (${inner})`;
  }
  if (note.startsWith('Confirmed ')) {
    return `${note.replace('Confirmed ', '')} confirm hua`;
  }
  if (note.startsWith('Accepted revision: ')) {
    return `Revised plan accept hua: ${note.replace('Accepted revision: ', '')}`;
  }
  return note;
}

export function translatePositiveUpdate(
  title: string,
  description: string,
  prev: FeasibilityStatus,
  next: FeasibilityStatus,
  scenarioId: string | null,
  lang: Language,
): { title: string; description: string } {
  if (lang === 'en') return { title, description };
  const scName = scenarioId && SCENARIO_HINGLISH[scenarioId] ? `${scenarioId}: ${SCENARIO_HINGLISH[scenarioId].name}` : title.replace('Positive update — ', '');
  const sourceWord = description.includes('simulated') ? 'simulated' : 'updated';
  return {
    title: `Positive update — ${scName}`,
    description: `Is ${sourceWord} outcome mein aapki feasibility ${translateFeasibilityStatus(prev, lang)} se behtar hokar ${translateFeasibilityStatus(next, lang)} ho gayi hai. Aapka active plan automatically nahi badla hai.`,
  };
}

export function translateRevisionRationale(
  proposedLabel: string,
  rationale: string,
  lang: Language,
): { label: string; rationale: string } {
  if (lang === 'en') return { label: proposedLabel, rationale };
  if (rationale.includes('cannot fully close the new shortfall')) {
    return {
      label: 'Current limits ke andar koi feasible adjustment nahi mila',
      rationale:
        'Aapki current risk limit, allowed timelines (36 mahine tak) aur declared affordable contribution limit is naye shortfall ko poora nahi kar sakti. Neeche alternatives dekhein ya apne inputs adjust karein.',
    };
  }
  if (rationale.includes('Increasing your monthly contribution')) {
    return {
      label: proposedLabel,
      rationale:
        'Apni affordable limit ke andar monthly contribution badhane se permitted risk mein rehkar naya shortfall poora ho jaata hai.',
    };
  }
  if (rationale.includes('Switching from Risk Minimisation')) {
    return {
      label: 'Goal Achievement par switch karein',
      rationale:
        'Risk Minimisation se Goal Achievement par jaana aapki permitted risk limit ke andar rehta hai aur gap poora karta hai.',
    };
  }
  if (rationale.includes('Extending your timeline to ')) {
    const m = rationale.match(/to (\d+) months/)?.[1] ?? '';
    return {
      label: `Timeline badha kar ${m} mahine karein`,
      rationale: `Apni timeline ${m} mahine tak badhane se contributions aur returns ko shortfall poora karne ke liye extra samay milta hai.`,
    };
  }
  if (rationale.includes('No permitted adjustment fully closes')) {
    return {
      label: proposedLabel,
      rationale:
        'Aapki current risk aur contribution limits ke andar koi bhi permitted adjustment shortfall poora nahi karta. Yeh option bache hue gap ko sabse zyada kam karta hai.',
    };
  }
  return { label: proposedLabel, rationale };
}

export function translateGeminiErrorMessage(message: string, lang: Language): string {
  if (lang === 'en') return message;
  // Already Hinglish from backend? Keep as-is
  if (/kuch|kripya|mahine|aapke|abhi|dobara|phir|samay|quota khatam/i.test(message)) {
    return message;
  }
  if (/timed out/i.test(message)) {
    return 'Request ka time out ho gaya. Aapke financial calculations safe hain — thodi der baad phir try karein.';
  }
  if (/daily.*quota/i.test(message)) {
    return 'Gemini ka daily quota khatam ho gaya hai. Aapke financial calculations available hain — quota reset hone ke baad phir try karein.';
  }
  if (/rate[- ]?limit/i.test(message)) {
    return 'Gemini abhi temporarily rate-limited hai. Kuch second rukk kar phir try karein.';
  }
  if (/unavailable/i.test(message)) {
    return 'Gemini explanation service abhi temporarily unavailable hai. Aapke financial calculations visible hain — thodi der mein phir try karein.';
  }
  return message;
}
