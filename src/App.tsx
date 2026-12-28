import { useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { AskGeminiDrawer } from './components/AskGeminiDrawer';
import { computeGoalTarget, runFinancialEngine } from './engine/financialEngine';
import { buildPendingRevision, evaluatePlanMonitoring } from './engine/planMonitoring';
import { runScenarioSimulation } from './engine/scenarioEngine';
import { useLanguage } from './i18n';
import {
  clearAppState,
  createInitialAppState,
  loadAppState,
  saveAppState,
} from './engine/storage';
import type {
  AppState,
  BaselinePlanVersion,
  GeminiScenarioRequest,
  ScenarioInputsOverride,
  ScenarioResult,
  ScreenId,
  StrategyResult,
} from './engine/types';
import { Screen0Profile } from './screens/Screen0Profile';
import { Screen1Goal } from './screens/Screen1Goal';
import { Screen2Finances } from './screens/Screen2Finances';
import { Screen3Risk } from './screens/Screen3Risk';
import { Screen4Review } from './screens/Screen4Review';
import { Screen5Feasibility } from './screens/Screen5Feasibility';
import { Screen6Strategies } from './screens/Screen6Strategies';
import { Screen7Confirmation } from './screens/Screen7Confirmation';
import { Screen8Dashboard } from './screens/Screen8Dashboard';
import { Screen9Alert } from './screens/Screen9Alert';
import { Screen10Revision } from './screens/Screen10Revision';

export default function App() {
  const { t, language } = useLanguage();
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [geminiOpen, setGeminiOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [savedExitView, setSavedExitView] = useState(false);

  // Persist canonical state to localStorage on every change
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Brief non-blocking feedback toast
  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Authoritative deterministic engine evaluation (Screen 5 always evaluates Goal Achievement)
  const engineResult = useMemo(() => {
    return runFinancialEngine(state.inputs, {
      strategyTypeToEvaluate: 'goal_achievement',
      corpusOverride: state.manualCorpusOverride ?? undefined,
    });
  }, [state.inputs, state.manualCorpusOverride]);

  const activeBaseline: BaselinePlanVersion | null =
    state.baselineHistory.length > 0
      ? state.baselineHistory[state.baselineHistory.length - 1]
      : null;

  const pendingEvents = useMemo(
    () => state.reassessmentEvents.filter((e) => e.status === 'pending'),
    [state.reassessmentEvents],
  );

  const navigate = (screen: ScreenId) => {
    setSavedExitView(false);
    setState((prev) => ({ ...prev, currentScreen: screen }));
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSaveAndExit = () => {
    saveAppState(state);
    setSavedExitView(true);
    showToast(t.app.toastSaved);
  };

  const handleConfirmPlan = () => {
    if (engineResult.paused) return;
    const baseStrat =
      state.proposedStrategy === 'risk_minimisation'
        ? engineResult.riskMinimisationStrategy
        : engineResult.goalAchievementStrategy;
    const customMix = state.proposedCustomMixId
      ? engineResult.eligibleAlternatives.find(
          (a) => a.allocation.id === state.proposedCustomMixId,
        )
      : null;
    const chosen = customMix ?? baseStrat;
    if (!chosen) return;

    const evalAtChosen = runFinancialEngine(state.inputs, {
      strategyTypeToEvaluate: state.proposedStrategy,
      corpusOverride: state.manualCorpusOverride ?? undefined,
    });

    const newVersion: BaselinePlanVersion = {
      version: state.baselineHistory.length + 1,
      createdAt: new Date().toISOString(),
      strategyType: state.proposedStrategy,
      allocation: chosen.allocation,
      monthlyContribution: chosen.monthlyContributionUsed,
      durationMonths: state.inputs.goal.durationMonths ?? 24,
      goalTarget: engineResult.goalTarget,
      projectedCorpus: chosen.projectedCorpus,
      fundedRatioPct: chosen.fundedRatioPct,
      fundingShortfall: chosen.fundingShortfall,
      feasibilityStatus: evalAtChosen.feasibilityStatus ?? 'Currently unfeasible',
      currentGoalCorpus: engineResult.currentGoalCorpus,
      corpusSource: state.manualCorpusOverride !== null ? 'manual_update' : 'user_entered',
      assumptions: {
        inflationAnnual: state.inputs.inflationAnnual,
        savingsAnnualReturn: state.inputs.savingsAnnualReturn,
        debtAnnualReturn: state.inputs.debtAnnualReturn,
        equityAnnualReturn: state.inputs.equityAnnualReturn,
      },
      note: customMix ? `Confirmed alternative (${chosen.label})` : `Confirmed ${chosen.label}`,
      emergencyFundFlag: engineResult.risk.emergencyFundFlag,
    };

    setState((prev) => ({
      ...prev,
      onboardingCompleted: true,
      baselineHistory: [...prev.baselineHistory, newVersion],
      dashboardStrategyView: 'goal_achievement',
      activeScenarioResult: null,
      positiveUpdate: null,
      currentScreen: 'screen_8',
    }));
    showToast(t.app.toastPlanActivated(newVersion.version));
  };

  const handleRunScenario = (override: ScenarioInputsOverride): string | null => {
    if (!activeBaseline) return t.app.errConfirmBaselineFirst;
    const { result, error } = runScenarioSimulation({
      inputs: state.inputs,
      baseline: activeBaseline,
      permittedRisk: engineResult.risk.permittedRiskScore ?? 0,
      override,
    });
    if (error || !result) {
      if (error && language === 'hinglish' && /M14|disabled/i.test(error)) {
        return 'M14 abhi disabled hai kyunki upper rate-change bound configure nahi hua hai.';
      }
      return error ?? t.app.errUnableScenario;
    }

    const { adverseEvent, positiveUpdate } = evaluatePlanMonitoring({
      scenario: result,
      baseline: activeBaseline,
      source: 'simulated',
      existingEvents: state.reassessmentEvents,
    });

    setState((prev) => ({
      ...prev,
      activeScenarioResult: result,
      positiveUpdate: positiveUpdate ?? prev.positiveUpdate,
      reassessmentEvents: adverseEvent
        ? [adverseEvent, ...prev.reassessmentEvents]
        : prev.reassessmentEvents,
    }));

    if (adverseEvent) {
      showToast(t.app.toastAdverseDetected);
    } else if (positiveUpdate) {
      showToast(t.app.toastPositiveUpdate);
    }
    return null;
  };

  const handleGeminiScenarioRequest = (
    req: GeminiScenarioRequest,
  ): ScenarioResult | string | null => {
    if (!activeBaseline) {
      // Allow quick hypothetical preview even before Screen 7 confirmation
      const strat = engineResult.goalAchievementStrategy;
      if (!strat || engineResult.paused) return null;
      const tempBaseline: BaselinePlanVersion = {
        version: 0,
        createdAt: new Date().toISOString(),
        strategyType: 'goal_achievement',
        allocation: strat.allocation,
        monthlyContribution: strat.monthlyContributionUsed,
        durationMonths: state.inputs.goal.durationMonths ?? 24,
        goalTarget: engineResult.goalTarget,
        projectedCorpus: strat.projectedCorpus,
        fundedRatioPct: strat.fundedRatioPct,
        fundingShortfall: strat.fundingShortfall,
        feasibilityStatus: engineResult.feasibilityStatus ?? 'Currently unfeasible',
        currentGoalCorpus: engineResult.currentGoalCorpus,
        corpusSource: 'user_entered',
        assumptions: {
          inflationAnnual: state.inputs.inflationAnnual,
          savingsAnnualReturn: state.inputs.savingsAnnualReturn,
          debtAnnualReturn: state.inputs.debtAnnualReturn,
          equityAnnualReturn: state.inputs.equityAnnualReturn,
        },
        note: 'Temporary preview',
        emergencyFundFlag: engineResult.risk.emergencyFundFlag,
      };
      const ov: ScenarioInputsOverride = {
        scenarioId: req.type === 'synthetic_scenario' && req.scenarioId ? req.scenarioId : 'N00',
        monthlyContributionOverride:
          req.type === 'contribution_change' ? req.monthlyContribution : undefined,
        durationMonthsOverride:
          req.type === 'duration_change' ? req.durationMonths : undefined,
        allocationOverride:
          req.type === 'strategy_switch' && req.strategy === 'risk_minimisation'
            ? engineResult.riskMinimisationStrategy?.allocation
            : undefined,
      };
      const { result, error } = runScenarioSimulation({
        inputs: state.inputs,
        baseline: tempBaseline,
        permittedRisk: engineResult.risk.permittedRiskScore ?? 0,
        override: ov,
      });
      return error ?? result;
    }

    const override: ScenarioInputsOverride = {
      scenarioId: req.type === 'synthetic_scenario' && req.scenarioId ? req.scenarioId : 'N00',
      monthlyContributionOverride:
        req.type === 'contribution_change' ? req.monthlyContribution : undefined,
      durationMonthsOverride: req.type === 'duration_change' ? req.durationMonths : undefined,
      allocationOverride:
        req.type === 'strategy_switch' && req.strategy === 'risk_minimisation'
          ? engineResult.riskMinimisationStrategy?.allocation
          : req.type === 'strategy_switch' && req.strategy === 'goal_achievement'
            ? engineResult.goalAchievementStrategy?.allocation
            : undefined,
    };

    const { result, error } = runScenarioSimulation({
      inputs: state.inputs,
      baseline: activeBaseline,
      permittedRisk: engineResult.risk.permittedRiskScore ?? 0,
      override,
    });
    if (error || !result) return error ?? t.app.errUnableScenario;
    return result;
  };

  const handleUpdateManualCorpus = (amount: number) => {
    if (!activeBaseline) return;
    const now = new Date().toISOString();
    const updatedInputs = { ...state.inputs };
    const engUpdated = runFinancialEngine(updatedInputs, {
      strategyTypeToEvaluate: activeBaseline.strategyType,
      corpusOverride: amount,
    });
    const chosen =
      activeBaseline.strategyType === 'risk_minimisation'
        ? engUpdated.riskMinimisationStrategy
        : engUpdated.goalAchievementStrategy;

    const syntheticCompare: ScenarioResult = {
      id: `manual-${Math.round(amount)}`,
      label: 'Manually updated goal balance',
      scenarioDefinition: null,
      isSynthetic: false,
      sourceLabel: 'Manually updated balance',
      useNormalDemoFeed: false,
      durationMonths: activeBaseline.durationMonths,
      allocationUsed: activeBaseline.allocation,
      baselineTarget: activeBaseline.goalTarget,
      scenarioTarget: engUpdated.goalTarget,
      baselineCorpusEnd: activeBaseline.projectedCorpus,
      scenarioCorpusEnd: chosen?.projectedCorpus ?? amount,
      baselineShortfall: activeBaseline.fundingShortfall,
      scenarioShortfall: chosen?.fundingShortfall ?? Math.max(0, engUpdated.goalTarget - amount),
      deltaCorpus: (chosen?.projectedCorpus ?? amount) - activeBaseline.projectedCorpus,
      deltaShortfall:
        (chosen?.fundingShortfall ?? 0) - activeBaseline.fundingShortfall,
      fundedRatioPct: chosen?.fundedRatioPct ?? 0,
      baselineFeasibility: activeBaseline.feasibilityStatus,
      scenarioFeasibility: engUpdated.feasibilityStatus ?? 'Currently unfeasible',
      monthlySeries: chosen?.monthlySeries ?? [],
      notes: ['Based on manually updated goal balance. Emergency savings remain excluded.'],
      contributionOverrideUsed: null,
      missedContributionMonths: [],
      effectiveInflationNote: `${(state.inputs.inflationAnnual * 100).toFixed(1)}% p.a. baseline`,
    };

    const { adverseEvent, positiveUpdate } = evaluatePlanMonitoring({
      scenario: syntheticCompare,
      baseline: activeBaseline,
      source: 'manual_update',
      existingEvents: state.reassessmentEvents,
    });

    setState((prev) => ({
      ...prev,
      manualCorpusOverride: amount,
      manualCorpusUpdatedAt: now,
      positiveUpdate: positiveUpdate ?? prev.positiveUpdate,
      reassessmentEvents: adverseEvent
        ? [adverseEvent, ...prev.reassessmentEvents]
        : prev.reassessmentEvents,
      baselineHistory: prev.baselineHistory.map((v, i) =>
        i === prev.baselineHistory.length - 1
          ? { ...v, currentGoalCorpus: amount, corpusSource: 'manual_update' }
          : v,
      ),
    }));
    showToast(
      adverseEvent
        ? t.app.toastBalanceAdverse
        : positiveUpdate
          ? t.app.toastBalancePositive
          : t.app.toastBalanceSaved,
    );
  };

  const handleUpdateContribution = (declaredMax: number) => {
    const nextInputs = {
      ...state.inputs,
      finances: { ...state.inputs.finances, declaredMaxContribution: declaredMax },
    };
    const nextEng = runFinancialEngine(nextInputs, {
      strategyTypeToEvaluate: activeBaseline?.strategyType ?? 'goal_achievement',
      corpusOverride: state.manualCorpusOverride ?? undefined,
    });
    const nextStrat =
      activeBaseline?.strategyType === 'risk_minimisation'
        ? nextEng.riskMinimisationStrategy
        : nextEng.goalAchievementStrategy;

    setState((prev) => {
      const nextHistory =
        activeBaseline && nextStrat
          ? [
              ...prev.baselineHistory,
              {
                ...activeBaseline,
                version: activeBaseline.version + 1,
                createdAt: new Date().toISOString(),
                monthlyContribution: nextEng.affordableContribution,
                projectedCorpus: nextStrat.projectedCorpus,
                fundedRatioPct: nextStrat.fundedRatioPct,
                fundingShortfall: nextStrat.fundingShortfall,
                feasibilityStatus: nextEng.feasibilityStatus ?? 'Currently unfeasible',
                note: 'Updated declared contribution limit',
              },
            ]
          : prev.baselineHistory;
      return { ...prev, inputs: nextInputs, baselineHistory: nextHistory };
    });
  };

  const handleReviewImpact = () => {
    const evt = pendingEvents[0];
    if (!evt || !activeBaseline) return;
    const rev = buildPendingRevision({
      event: evt,
      baseline: activeBaseline,
      inputs: state.inputs,
    });
    setState((prev) => ({
      ...prev,
      pendingRevision: rev,
      currentScreen: 'screen_10',
    }));
  };

  const handleAcceptRevision = (option: StrategyResult | null) => {
    if (!activeBaseline || !state.pendingRevision || !option) return;
    const rev = state.pendingRevision;
    const newDuration = rev.proposedDurationMonths ?? activeBaseline.durationMonths;
    const newTarget =
      option.targetAmount ||
      computeGoalTarget(
        state.inputs.goal.currentCost ?? 0,
        state.inputs.inflationAnnual,
        newDuration,
      );

    const nextVersion: BaselinePlanVersion = {
      version: activeBaseline.version + 1,
      createdAt: new Date().toISOString(),
      strategyType:
        option.strategyType === 'risk_minimisation' ? 'risk_minimisation' : 'goal_achievement',
      allocation: option.allocation,
      monthlyContribution: option.monthlyContributionUsed,
      durationMonths: newDuration,
      goalTarget: newTarget,
      projectedCorpus: option.projectedCorpus,
      fundedRatioPct: option.fundedRatioPct,
      fundingShortfall: option.fundingShortfall,
      feasibilityStatus:
        option.projectedCorpus >= newTarget - 1e-6 ? 'Achievable' : 'Needs adjustment',
      currentGoalCorpus: activeBaseline.currentGoalCorpus,
      corpusSource: rev.event.source === 'manual_update' ? 'manual_update' : 'simulated',
      assumptions: activeBaseline.assumptions,
      note: `Accepted revision: ${option.label}`,
      emergencyFundFlag: engineResult.risk.emergencyFundFlag,
    };

    setState((prev) => ({
      ...prev,
      inputs: {
        ...prev.inputs,
        goal: { ...prev.inputs.goal, durationMonths: newDuration },
      },
      baselineHistory: [...prev.baselineHistory, nextVersion],
      reassessmentEvents: prev.reassessmentEvents.map((e) =>
        e.id === rev.eventId ? { ...e, status: 'accepted' } : e,
      ),
      pendingRevision: null,
      activeScenarioResult: null,
      currentScreen: 'screen_8',
    }));
    showToast(t.app.toastRevisedActivated(nextVersion.version));
  };

  const handleKeepExisting = () => {
    const rev = state.pendingRevision;
    setState((prev) => ({
      ...prev,
      reassessmentEvents: rev
        ? prev.reassessmentEvents.map((e) =>
            e.id === rev.eventId ? { ...e, status: 'kept_existing' } : e,
          )
        : prev.reassessmentEvents,
      pendingRevision: null,
      currentScreen: 'screen_8',
    }));
    showToast(t.app.toastExistingKept);
  };

  const handleDismissAlert = () => {
    const evt = pendingEvents[0];
    setState((prev) => ({
      ...prev,
      reassessmentEvents: evt
        ? prev.reassessmentEvents.map((e) =>
            e.id === evt.id ? { ...e, status: 'dismissed' } : e,
          )
        : prev.reassessmentEvents,
      currentScreen: 'screen_8',
    }));
  };

  const handleFullReset = () => {
    clearAppState();
    setState(createInitialAppState());
    setConfirmResetOpen(false);
    setSavedExitView(false);
    showToast(t.app.toastCleared);
  };

  const canShowHeaderGemini = [
    'screen_5',
    'screen_6',
    'screen_8',
    'screen_9',
    'screen_10',
  ].includes(state.currentScreen);

  return (
    <AppShell
      currentScreen={state.currentScreen}
      hasActiveBaseline={activeBaseline !== null}
      pendingAlertCount={pendingEvents.length}
      onNavigate={navigate}
      onSaveAndExit={handleSaveAndExit}
      onOpenGemini={canShowHeaderGemini ? () => setGeminiOpen(true) : undefined}
      onResetApp={() => setConfirmResetOpen(true)}
    >
      {toast ? (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-40 max-w-sm bg-ink text-white text-[12px] font-medium px-4 py-2.5 rounded-lg shadow-[0_6px_20px_rgba(18,22,25,0.16)]"
        >
          {toast}
        </div>
      ) : null}

      {/* Inline reset confirmation dialog */}
      {confirmResetOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/25 backdrop-blur-[1px] px-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.app.resetDialogAria}
        >
          <div className="bg-surface border border-line rounded-xl p-5 sm:p-6 max-w-md w-full space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-ink">
                {t.app.resetDialogTitle}
              </h2>
              <p className="text-[13px] text-ink-secondary leading-relaxed">
                {t.app.resetDialogBody}
              </p>
            </div>
            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 text-[13px] font-medium rounded-lg border border-line-strong bg-surface text-ink hover:bg-surface-subtle cursor-pointer min-h-[40px]"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={handleFullReset}
                className="px-4 py-2 text-[13px] font-semibold rounded-lg bg-danger text-white hover:opacity-90 cursor-pointer min-h-[40px]"
              >
                {t.app.clearEverything}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {savedExitView ? (
        <div className="max-w-[560px] mx-auto bg-surface border border-line rounded-xl p-6 sm:p-7 space-y-4 my-6">
          <div className="space-y-1.5">
            <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">
              {t.app.savedExitTitle}
            </h1>
            <p className="text-[13px] text-ink-secondary leading-relaxed">
              {t.app.savedExitBody}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSavedExitView(false)}
            className="px-5 py-2.5 text-[13px] font-semibold rounded-lg bg-accent text-white hover:bg-accent-hover cursor-pointer min-h-[42px]"
          >
            {t.app.resumePlanning}
          </button>
        </div>
      ) : null}

      {!savedExitView && state.currentScreen === 'screen_0' ? (
        <Screen0Profile
          profile={state.inputs.profile}
          onUpdate={(patch) =>
            setState((prev) => ({
              ...prev,
              inputsDirtySinceCalculation: true,
              inputs: {
                ...prev.inputs,
                profile: { ...prev.inputs.profile, ...patch },
              },
            }))
          }
          onContinue={() => navigate('screen_1')}
          onSaveAndExit={handleSaveAndExit}
        />
      ) : null}

      {!savedExitView && state.currentScreen === 'screen_1' ? (
        <Screen1Goal
          goal={state.inputs.goal}
          onUpdate={(patch) =>
            setState((prev) => ({
              ...prev,
              inputsDirtySinceCalculation: true,
              inputs: {
                ...prev.inputs,
                goal: { ...prev.inputs.goal, ...patch },
              },
            }))
          }
          onBack={() => navigate('screen_0')}
          onContinue={() => navigate('screen_2')}
          onSaveAndExit={handleSaveAndExit}
        />
      ) : null}

      {!savedExitView && state.currentScreen === 'screen_2' ? (
        <Screen2Finances
          profile={state.inputs.profile}
          finances={state.inputs.finances}
          onUpdateProfile={(patch) =>
            setState((prev) => ({
              ...prev,
              inputsDirtySinceCalculation: true,
              inputs: {
                ...prev.inputs,
                profile: { ...prev.inputs.profile, ...patch },
              },
            }))
          }
          onUpdateFinances={(patch) =>
            setState((prev) => ({
              ...prev,
              inputsDirtySinceCalculation: true,
              manualCorpusOverride: null,
              inputs: {
                ...prev.inputs,
                finances: { ...prev.inputs.finances, ...patch },
              },
            }))
          }
          onBack={() => navigate('screen_1')}
          onContinue={() => navigate('screen_3')}
          onSaveAndExit={handleSaveAndExit}
        />
      ) : null}

      {!savedExitView && state.currentScreen === 'screen_3' ? (
        <Screen3Risk
          incomeStability={state.inputs.profile.incomeStability}
          riskPreference={state.inputs.risk.riskPreference}
          onUpdateStability={(incomeStability) =>
            setState((prev) => ({
              ...prev,
              inputsDirtySinceCalculation: true,
              inputs: {
                ...prev.inputs,
                profile: { ...prev.inputs.profile, incomeStability },
              },
            }))
          }
          onUpdatePreference={(riskPreference) =>
            setState((prev) => ({
              ...prev,
              inputsDirtySinceCalculation: true,
              inputs: {
                ...prev.inputs,
                risk: { ...prev.inputs.risk, riskPreference },
              },
            }))
          }
          onBack={() => navigate('screen_2')}
          onContinue={() => navigate('screen_4')}
          onSaveAndExit={handleSaveAndExit}
        />
      ) : null}

      {!savedExitView && state.currentScreen === 'screen_4' ? (
        <Screen4Review
          inputs={state.inputs}
          onEdit={navigate}
          onBack={() => navigate('screen_3')}
          onConfirmAndCalculate={() => {
            setState((prev) => ({
              ...prev,
              inputsConfirmed: true,
              inputsDirtySinceCalculation: false,
              currentScreen: 'screen_5',
            }));
          }}
          onSaveAndExit={handleSaveAndExit}
        />
      ) : null}

      {!savedExitView && state.currentScreen === 'screen_5' ? (
        <Screen5Feasibility
          inputs={state.inputs}
          result={engineResult}
          onContinueToStrategies={() => {
            setState((prev) => ({
              ...prev,
              proposedStrategy: 'goal_achievement',
              proposedCustomMixId: null,
              currentScreen: 'screen_6',
            }));
          }}
          onEditInputs={navigate}
          onOpenGemini={() => setGeminiOpen(true)}
        />
      ) : null}

      {!savedExitView && state.currentScreen === 'screen_6' ? (
        <Screen6Strategies
          result={engineResult}
          selectedStrategy={state.proposedStrategy}
          selectedCustomMixId={state.proposedCustomMixId}
          onSelectStrategy={(proposedStrategy, proposedCustomMixId = null) =>
            setState((prev) => ({
              ...prev,
              proposedStrategy,
              proposedCustomMixId,
            }))
          }
          onConfirmSelection={() => navigate('screen_7')}
          onBack={() => navigate('screen_5')}
          onOpenGemini={() => setGeminiOpen(true)}
        />
      ) : null}

      {!savedExitView && state.currentScreen === 'screen_7' ? (
        <Screen7Confirmation
          inputs={state.inputs}
          result={engineResult}
          proposedStrategy={state.proposedStrategy}
          proposedCustomMixId={state.proposedCustomMixId}
          onConfirmPlan={handleConfirmPlan}
          onEditPlan={() => navigate('screen_6')}
          onBack={() => navigate('screen_5')}
        />
      ) : null}

      {!savedExitView && state.currentScreen === 'screen_8' && activeBaseline ? (
        <Screen8Dashboard
          inputs={state.inputs}
          engineResult={engineResult}
          baseline={activeBaseline}
          baselineHistory={state.baselineHistory}
          strategyView={state.dashboardStrategyView}
          activeScenario={state.activeScenarioResult}
          pendingEvents={pendingEvents}
          positiveUpdate={state.positiveUpdate}
          manualCorpusUpdatedAt={state.manualCorpusUpdatedAt}
          onChangeStrategyView={(dashboardStrategyView) =>
            setState((prev) => ({ ...prev, dashboardStrategyView }))
          }
          onRunScenario={handleRunScenario}
          onClearScenario={() =>
            setState((prev) => ({ ...prev, activeScenarioResult: null }))
          }
          onUpdateManualCorpus={handleUpdateManualCorpus}
          onUpdateContribution={handleUpdateContribution}
          onDismissPositiveUpdate={() =>
            setState((prev) => ({
              ...prev,
              positiveUpdate: prev.positiveUpdate
                ? { ...prev.positiveUpdate, dismissed: true }
                : null,
            }))
          }
          onOpenGemini={() => setGeminiOpen(true)}
          onReviewAlert={() => navigate('screen_9')}
        />
      ) : null}

      {!savedExitView && state.currentScreen === 'screen_8' && !activeBaseline ? (
        <div className="max-w-[560px] mx-auto bg-surface border border-line rounded-xl p-6 sm:p-7 space-y-4 my-6">
          <div className="space-y-1.5">
            <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">
              {t.app.noActivePlanTitle}
            </h1>
            <p className="text-[13px] text-ink-secondary leading-relaxed">
              {t.app.noActivePlanBody}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('screen_0')}
            className="px-5 py-2.5 text-[13px] font-semibold rounded-lg bg-accent text-white hover:bg-accent-hover cursor-pointer min-h-[42px]"
          >
            {t.app.startPlanning}
          </button>
        </div>
      ) : null}

      {!savedExitView && state.currentScreen === 'screen_9' ? (
        <Screen9Alert
          event={pendingEvents[0] ?? null}
          onReviewImpact={handleReviewImpact}
          onDismiss={handleDismissAlert}
          onOpenGemini={() => setGeminiOpen(true)}
        />
      ) : null}

      {!savedExitView && state.currentScreen === 'screen_10' ? (
        <Screen10Revision
          revision={state.pendingRevision}
          onAcceptRevision={handleAcceptRevision}
          onKeepExisting={handleKeepExisting}
          onOpenGemini={() => setGeminiOpen(true)}
          onBack={() => navigate('screen_8')}
        />
      ) : null}

      <AskGeminiDrawer
        open={geminiOpen}
        onClose={() => setGeminiOpen(false)}
        screen={state.currentScreen}
        inputs={state.inputs}
        engineResult={engineResult}
        activeBaseline={activeBaseline}
        activeScenario={state.activeScenarioResult}
        pendingEvent={pendingEvents[0] ?? null}
        pendingRevision={state.pendingRevision}
        onRunScenarioRequest={handleGeminiScenarioRequest}
      />
    </AppShell>
  );
}
