import { useState } from 'react';
import {
  IndianRupee,
  MessageSquare,
  PieChart,
  ShieldCheck,
  SlidersHorizontal,
  Wallet,
} from 'lucide-react';
import {
  AllocationStackedBar,
  EmergencyReserveBar,
  ProjectionChart,
} from '../components/Charts';
import { CurrencyField, SectionRow } from '../components/FormFields';
import { BTN_PRIMARY, BTN_SECONDARY, ExpandableNote, KpiStrip, NoticeBanner, PageHeader } from '../components/ui';
import { ENGINE_CONFIG, type AllowedDuration } from '../engine/config';
import {
  formatFundedRatio,
  formatINR,
  formatMixSummary,
  formatSignedINR,
  formatTargetDate,
} from '../engine/format';
import { SCENARIO_CATALOG } from '../engine/syntheticMarketData';
import type {
  BaselinePlanVersion,
  CanonicalInputs,
  FeasibilityResult,
  PositiveUpdateBanner,
  ReassessmentEvent,
  ScenarioInputsOverride,
  ScenarioResult,
  StrategyType,
} from '../engine/types';
import { useLanguage } from '../i18n';
import {
  translateBaselineNote,
  translateEventCopy,
  translateFeasibilityStatus,
  translatePositiveUpdate,
  translateScenario,
  translateScenarioLabel,
  translateScenarioNote,
  translateScenarioSource,
  translateStrategyDescription,
} from '../i18n/translations';

export function Screen8Dashboard(props: {
  inputs: CanonicalInputs;
  engineResult: FeasibilityResult;
  baseline: BaselinePlanVersion;
  baselineHistory: BaselinePlanVersion[];
  strategyView: StrategyType;
  activeScenario: ScenarioResult | null;
  pendingEvents: ReassessmentEvent[];
  positiveUpdate: PositiveUpdateBanner | null;
  manualCorpusUpdatedAt: string | null;
  onChangeStrategyView: (view: StrategyType) => void;
  onRunScenario: (override: ScenarioInputsOverride) => string | null;
  onClearScenario: () => void;
  onUpdateManualCorpus: (amount: number) => void;
  onUpdateContribution: (amount: number) => void;
  onDismissPositiveUpdate: () => void;
  onOpenGemini: () => void;
  onReviewAlert: () => void;
}) {
  const {
    inputs,
    engineResult,
    baseline,
    baselineHistory,
    strategyView,
    activeScenario,
    pendingEvents,
    positiveUpdate,
    manualCorpusUpdatedAt,
    onChangeStrategyView,
    onRunScenario,
    onClearScenario,
    onUpdateManualCorpus,
    onUpdateContribution,
    onDismissPositiveUpdate,
    onOpenGemini,
    onReviewAlert,
  } = props;

  const { language, t } = useLanguage();
  const [panel, setPanel] = useState<'none' | 'simulate' | 'contribution' | 'balance' | 'allocation'>('none');
  const [scenarioId, setScenarioId] = useState('S01');
  const [simDuration, setSimDuration] = useState<AllowedDuration>(baseline.durationMonths);
  const [simContribution, setSimContribution] = useState<number | null>(baseline.monthlyContribution);
  const [useNormalDemoFeed, setUseNormalDemoFeed] = useState(false);
  const [useActiveBlend, setUseActiveBlend] = useState(true);
  const [simError, setSimError] = useState<string | null>(null);

  const [manualBalInput, setManualBalInput] = useState<number | null>(baseline.currentGoalCorpus);
  const [contribInput, setContribInput] = useState<number | null>(baseline.monthlyContribution);
  const [contribSaved, setContribSaved] = useState(false);

  const comparisonStrat =
    strategyView === 'risk_minimisation'
      ? engineResult.riskMinimisationStrategy
      : engineResult.goalAchievementStrategy;

  const baselineSeries =
    (baseline.strategyType === 'risk_minimisation'
      ? engineResult.riskMinimisationStrategy?.monthlySeries
      : engineResult.goalAchievementStrategy?.monthlySeries) ?? [];

  const goalAchievedPct =
    baseline.goalTarget > 0
      ? Math.min(100, (baseline.currentGoalCorpus / baseline.goalTarget) * 100)
      : 100;

  const latestPending = pendingEvents[0] ?? null;
  const latestPendingCopy = latestPending ? translateEventCopy(latestPending, language) : null;
  const positiveCopy = positiveUpdate
    ? translatePositiveUpdate(
        positiveUpdate.title,
        positiveUpdate.description,
        positiveUpdate.previousFeasibility,
        positiveUpdate.newFeasibility,
        positiveUpdate.scenarioId,
        language,
      )
    : null;
  const selectedScenarioDef = SCENARIO_CATALOG.find((s) => s.id === scenarioId);
  const activeScenarioDisplayLabel = activeScenario
    ? translateScenarioLabel(activeScenario.scenarioDefinition?.id, activeScenario.label, language)
    : '';
  const comparisonCopy = comparisonStrat
    ? translateStrategyDescription(comparisonStrat, language)
    : null;

  const handleRunSimulation = () => {
    setSimError(null);
    const err = onRunScenario({
      scenarioId,
      durationMonthsOverride: simDuration,
      monthlyContributionOverride: simContribution ?? baseline.monthlyContribution,
      useNormalDemoFeed,
      allocationOverride: useActiveBlend ? baseline.allocation : undefined,
    });
    if (err) {
      setSimError(err);
    }
  };

  const baselineTone =
    baseline.feasibilityStatus === 'Achievable'
      ? 'positive'
      : baseline.feasibilityStatus === 'Needs adjustment'
        ? 'warning'
        : 'danger';

  const toolbarBtnClass = (active: boolean, primaryActive = false) =>
    `inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[12px] sm:text-[13px] font-medium rounded-lg border transition-colors cursor-pointer min-h-[36px] sm:min-h-[38px] whitespace-nowrap shrink-0 ${
      active
        ? primaryActive
          ? 'border-accent bg-accent text-white font-semibold'
          : 'border-accent-line bg-accent-soft text-accent font-semibold'
        : 'border-line-strong bg-surface text-ink hover:bg-surface-subtle'
    }`;

  return (
    <div className="max-w-[1120px] mx-auto space-y-3.5 sm:space-y-6">
      {/* Header + nearby Strategy comparison toggle (default Goal Achievement) */}
      <PageHeader
        title={t.screen8.title}
        meta={
          <>
            <span className="font-semibold text-ink">{inputs.goal.name}</span>
            <span aria-hidden="true">·</span>
            <span>{t.screen8.planVersion(baseline.version)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {baseline.durationMonths} {t.common.months} ({formatTargetDate(baseline.durationMonths)})
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {baseline.corpusSource === 'manual_update'
                ? t.screen8.sourceManual
                : baseline.corpusSource === 'simulated'
                  ? t.screen8.sourceSimulated
                  : t.screen8.sourceUserEntered}
            </span>
          </>
        }
        rightSlot={
          <div
            className="grid grid-cols-2 sm:inline-flex p-0.5 rounded-lg bg-surface-subtle border border-line w-full sm:w-auto shrink-0"
            role="group"
            aria-label={t.screen8.comparisonAria}
          >
            <button
              type="button"
              aria-pressed={strategyView === 'goal_achievement'}
              onClick={() => onChangeStrategyView('goal_achievement')}
              className={`px-2 sm:px-3 py-1.5 text-[11.5px] sm:text-[12px] font-semibold leading-tight text-center rounded-md transition-all sm:whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                strategyView === 'goal_achievement'
                  ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(18,22,25,0.06)] border border-line'
                  : 'text-ink-secondary hover:text-ink border border-transparent'
              }`}
            >
              {t.common.goalAchievement}
            </button>
            <button
              type="button"
              aria-pressed={strategyView === 'risk_minimisation'}
              onClick={() => onChangeStrategyView('risk_minimisation')}
              className={`px-2 sm:px-3 py-1.5 text-[11.5px] sm:text-[12px] font-semibold leading-tight text-center rounded-md transition-all sm:whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                strategyView === 'risk_minimisation'
                  ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(18,22,25,0.06)] border border-line'
                  : 'text-ink-secondary hover:text-ink border border-transparent'
              }`}
            >
              {t.common.riskMinimisation}
            </button>
          </div>
        }
        compact
      />

      {/* Non-blocking upside positive-update banner INSIDE Screen 8 (never triggers Screen 9) */}
      {positiveUpdate && !positiveUpdate.dismissed && positiveCopy ? (
        <NoticeBanner
          tone="positive"
          title={positiveCopy.title}
          action={
            <button
              type="button"
              onClick={onDismissPositiveUpdate}
              className="text-[12px] font-semibold px-3 py-1.5 rounded-lg border border-positive-line bg-surface text-ink hover:bg-surface-subtle whitespace-nowrap shrink-0 cursor-pointer min-h-[34px]"
            >
              {t.screen8.dismissUpdate}
            </button>
          }
        >
          <p>{positiveCopy.description}</p>
          <div className="text-[12px] tabular-nums text-ink-muted mt-1">
            {translateFeasibilityStatus(positiveUpdate.previousFeasibility, language)} →{' '}
            {translateFeasibilityStatus(positiveUpdate.newFeasibility, language)} ·{' '}
            {formatSignedINR(positiveUpdate.deltaCorpus)} vs baseline ·{' '}
            {t.screen8.fundedRatioInline(formatFundedRatio(positiveUpdate.newFundedRatioPct))}
          </div>
        </NoticeBanner>
      ) : null}

      {/* Pending material adverse event link */}
      {latestPending && latestPendingCopy ? (
        <NoticeBanner
          tone="danger"
          title={t.screen8.reassessmentNeeded(latestPendingCopy.title)}
          action={
            <button
              type="button"
              onClick={onReviewAlert}
              className="text-[12px] font-semibold px-3.5 py-2 rounded-lg bg-danger text-white hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
            >
              {t.screen8.reviewNotification}
            </button>
          }
        >
          {latestPendingCopy.whyItMatters}
        </NoticeBanner>
      ) : null}

      {/* Active Baseline KPI strip */}
      <KpiStrip
        items={[
          {
            label: t.screen8.kpiTarget,
            value: formatINR(baseline.goalTarget),
            sublabel: translateFeasibilityStatus(baseline.feasibilityStatus, language),
            tone: baselineTone,
          },
          {
            label: t.screen8.kpiCorpus,
            value: formatINR(baseline.currentGoalCorpus),
            sublabel: t.screen8.achievedSoFar(formatFundedRatio(goalAchievedPct)),
          },
          {
            label: t.screen8.kpiProjected,
            value: formatINR(baseline.projectedCorpus),
            sublabel: t.screen8.fundedRatioInline(formatFundedRatio(baseline.fundedRatioPct)),
            tone: baseline.feasibilityStatus === 'Achievable' ? 'positive' : 'default',
          },
          {
            label: t.screen8.kpiContribution,
            value: formatINR(baseline.monthlyContribution),
            sublabel: t.screen8.activePrefix(
              baseline.strategyType === 'risk_minimisation'
                ? t.common.riskMinShort
                : t.common.goalAchievement,
            ),
          },
        ]}
      />

      {/* Action toolbar */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => setPanel(panel === 'simulate' ? 'none' : 'simulate')}
          className={toolbarBtnClass(panel === 'simulate', true)}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
          {t.screen8.btnSimulate}
        </button>
        <button
          type="button"
          onClick={() => {
            setContribSaved(false);
            setPanel(panel === 'contribution' ? 'none' : 'contribution');
          }}
          className={toolbarBtnClass(panel === 'contribution')}
        >
          <IndianRupee className="w-3.5 h-3.5" strokeWidth={1.75} />
          {t.screen8.btnUpdateContribution}
        </button>
        <button
          type="button"
          onClick={() => setPanel(panel === 'balance' ? 'none' : 'balance')}
          className={toolbarBtnClass(panel === 'balance')}
        >
          <Wallet className="w-3.5 h-3.5" strokeWidth={1.75} />
          {t.screen8.btnUpdateBalance}
        </button>
        <button
          type="button"
          onClick={() => setPanel(panel === 'allocation' ? 'none' : 'allocation')}
          className={toolbarBtnClass(panel === 'allocation')}
        >
          <PieChart className="w-3.5 h-3.5" strokeWidth={1.75} />
          {t.screen8.btnViewAllocation}
        </button>
        <button
          type="button"
          onClick={onOpenGemini}
          className={toolbarBtnClass(false)}
        >
          <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
          {t.common.askGemini}
        </button>
      </div>

      {/* Expandable interactive panels */}
      {panel === 'simulate' ? (
        <section className="bg-surface border border-line rounded-xl overflow-hidden">
          <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">{t.screen8.simTitle}</h2>
            </div>
            {activeScenario ? (
              <button
                type="button"
                onClick={onClearScenario}
                className="text-[12px] font-semibold text-accent hover:text-accent-hover cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                {t.screen8.returnToBaseline}
              </button>
            ) : null}
          </div>

          <div className="p-3.5 sm:p-5 space-y-3.5 sm:space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
              <div className="space-y-1.5">
                <label htmlFor="sim-scenario" className="block text-[13px] font-medium text-ink">
                  {t.screen8.syntheticScenarioLabel}
                </label>
                <select
                  id="sim-scenario"
                  value={scenarioId}
                  onChange={(e) => {
                    setScenarioId(e.target.value);
                    setSimError(null);
                  }}
                  className="w-full rounded-lg border border-line-strong px-3 py-2 text-[13px] text-ink bg-surface min-h-[42px] focus:outline-none focus:border-accent-vivid focus:ring-2 focus:ring-accent-vivid/15"
                >
                  {SCENARIO_CATALOG.map((sc) => {
                    const scCopy = translateScenario(sc, language);
                    return (
                      <option key={sc.id} value={sc.id} disabled={!sc.enabled}>
                        {sc.id}: {scCopy.name}
                        {!sc.enabled ? t.screen8.disabledOptionSuffix : ''}
                      </option>
                    );
                  })}
                </select>
                <p className="text-[12px] text-ink-muted leading-snug">
                  {selectedScenarioDef
                    ? translateScenario(selectedScenarioDef, language).description
                    : ''}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="text-[13px] font-medium text-ink">{t.screen8.whatIfTimeline}</div>
                <div className="flex flex-wrap gap-1.5">
                  {ENGINE_CONFIG.allowedDurations.map((d) => (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={simDuration === d}
                      onClick={() => setSimDuration(d)}
                      className={`px-3 py-2 text-[12px] tabular-nums rounded-lg border transition-colors cursor-pointer min-h-[38px] ${
                        simDuration === d
                          ? 'border-accent bg-accent-soft text-accent font-semibold'
                          : 'border-line-strong bg-surface text-ink hover:bg-surface-subtle'
                      }`}
                    >
                      {d}
                      {t.common.monthShort}
                    </button>
                  ))}
                </div>
              </div>

              <CurrencyField
                id="sim-contrib"
                label={t.screen8.whatIfContribution}
                value={simContribution}
                onChange={setSimContribution}
                helper={t.screen8.activePlanUses(formatINR(baseline.monthlyContribution))}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-[12px] text-ink-secondary pt-3 border-t border-line">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useActiveBlend}
                  onChange={(e) => setUseActiveBlend(e.target.checked)}
                  className="w-4 h-4 accent-accent"
                />
                <span>{t.screen8.testActiveBlend(formatMixSummary(baseline.allocation))}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useNormalDemoFeed}
                  onChange={(e) => setUseNormalDemoFeed(e.target.checked)}
                  className="w-4 h-4 accent-accent"
                />
                <span>{t.screen8.useNormalFeed}</span>
              </label>
            </div>

            {simError ? (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-lg border border-warning-line bg-warning-soft text-[12px] text-warning"
              >
                {simError}
              </div>
            ) : null}

            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
              <ExpandableNote label={t.common.calculationDetails} variant="inline">
                <p>{t.screen8.simSubtitle}</p>
                <p>{t.screen8.m14DisabledNote}</p>
              </ExpandableNote>
              <button type="button" onClick={handleRunSimulation} className={BTN_PRIMARY}>
                {t.screen8.runSimulation}
              </button>
            </div>

            {/* Scenario result readout */}
            {activeScenario ? (
              <div className="pt-4 border-t border-line space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[12px] font-semibold text-equity">
                      {t.screen8.simOutcomeBanner}
                    </div>
                    <h3 className="text-[15px] font-semibold text-ink">
                      {activeScenarioDisplayLabel}
                    </h3>
                    <p className="text-[12px] text-ink-muted">
                      {translateScenarioSource(activeScenario.sourceLabel, language)}
                    </p>
                  </div>
                  <span className="text-[12px] tabular-nums text-ink-secondary">
                    {translateFeasibilityStatus(activeScenario.baselineFeasibility, language)} →{' '}
                    {translateFeasibilityStatus(activeScenario.scenarioFeasibility, language)}
                  </span>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 border border-line rounded-lg overflow-hidden divide-x divide-y lg:divide-y-0 divide-line bg-surface-subtle/50 text-[13px]">
                  <div className="px-3.5 py-2.5">
                    <div className="text-[11px] text-ink-muted">{t.screen8.simCorpus}</div>
                    <div className="font-semibold tabular-nums text-ink mt-0.5">
                      {formatINR(activeScenario.scenarioCorpusEnd)}
                    </div>
                  </div>
                  <div className="px-3.5 py-2.5">
                    <div className="text-[11px] text-ink-muted">{t.screen8.diffVsBaseline}</div>
                    <div
                      className={`font-semibold tabular-nums mt-0.5 ${
                        activeScenario.deltaCorpus >= 0 ? 'text-positive' : 'text-danger'
                      }`}
                    >
                      {formatSignedINR(activeScenario.deltaCorpus)}
                    </div>
                  </div>
                  <div className="px-3.5 py-2.5">
                    <div className="text-[11px] text-ink-muted">{t.screen8.simTarget}</div>
                    <div className="font-semibold tabular-nums text-ink mt-0.5">
                      {formatINR(activeScenario.scenarioTarget)}
                    </div>
                  </div>
                  <div className="px-3.5 py-2.5">
                    <div className="text-[11px] text-ink-muted">{t.screen8.simFundedRatio}</div>
                    <div className="font-semibold tabular-nums text-ink mt-0.5">
                      {formatFundedRatio(activeScenario.fundedRatioPct)}
                    </div>
                  </div>
                </div>

                {activeScenario.notes.length > 0 ? (
                  <ul className="text-[12px] text-ink-secondary list-disc pl-4 space-y-1">
                    {activeScenario.notes.map((n, i) => (
                      <li key={i}>{translateScenarioNote(n, language)}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {panel === 'contribution' ? (
        <section className="bg-surface border border-line rounded-xl overflow-hidden">
          <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line">
            <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">{t.screen8.contribTitle}</h2>
            <ExpandableNote label={t.common.calculationDetails} variant="inline">
              <p>{t.screen8.contribSubtitle}</p>
            </ExpandableNote>
          </div>
          <div className="p-5 space-y-4">
            <div className="max-w-[360px]">
              <CurrencyField
                id="dash-contrib-update"
                label={t.screen8.newContribLabel}
                value={contribInput}
                onChange={(val) => {
                  setContribInput(val);
                  setContribSaved(false);
                }}
              />
            </div>
            {contribSaved ? (
              <p className="text-[12px] text-accent font-medium">{t.screen8.contribUpdatedMsg}</p>
            ) : null}
            <button
              type="button"
              onClick={() => {
                if (contribInput !== null && contribInput >= 0) {
                  onUpdateContribution(contribInput);
                  setContribSaved(true);
                }
              }}
              className={BTN_PRIMARY}
            >
              {t.screen8.saveContribution}
            </button>
          </div>
        </section>
      ) : null}

      {panel === 'balance' ? (
        <section className="bg-surface border border-line rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-line">
            <h2 className="text-[14px] font-semibold text-ink">{t.screen8.balanceTitle}</h2>
            <p className="text-[12px] text-ink-secondary mt-0.5">{t.screen8.balanceSubtitle}</p>
          </div>
          <div className="p-5 space-y-4">
            <div className="max-w-[360px]">
              <CurrencyField
                id="dash-balance-update"
                label={t.screen8.updatedBalanceLabel}
                value={manualBalInput}
                onChange={setManualBalInput}
              />
            </div>
            {manualCorpusUpdatedAt ? (
              <p className="text-[12px] text-ink-muted tabular-nums">
                {t.screen8.lastManuallyUpdated(
                  new Date(manualCorpusUpdatedAt).toLocaleString('en-IN'),
                )}
              </p>
            ) : null}
            <button
              type="button"
              onClick={() => {
                if (manualBalInput !== null && manualBalInput >= 0) {
                  onUpdateManualCorpus(manualBalInput);
                  setPanel('none');
                }
              }}
              className={BTN_PRIMARY}
            >
              {t.screen8.updateBalanceBtn}
            </button>
          </div>
        </section>
      ) : null}

      {panel === 'allocation' ? (
        <section className="bg-surface border border-line rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-line">
            <h2 className="text-[14px] font-semibold text-ink">{t.screen8.allocationTitle}</h2>
          </div>
          <div className="p-3.5 sm:p-5 space-y-3 sm:space-y-4">
            <AllocationStackedBar allocation={baseline.allocation} />
            <div className="pt-2 border-t border-line">
              <ExpandableNote label={t.common.importantAssumptions} variant="inline">
                <p className="tabular-nums">
                  {t.screen8.expectedReturnsSummary(
                    (baseline.assumptions.savingsAnnualReturn * 100).toFixed(1),
                    (baseline.assumptions.debtAnnualReturn * 100).toFixed(1),
                    (baseline.assumptions.equityAnnualReturn * 100).toFixed(1),
                  )}
                </p>
                <p className="tabular-nums">
                  {t.screen8.inflationAssumptionsSummary(
                    (baseline.assumptions.inflationAnnual * 100).toFixed(1),
                  )}
                </p>
              </ExpandableNote>
            </div>
          </div>
        </section>
      ) : null}

      {/* Main Chart + Side Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-start">
        <section className="lg:col-span-8 bg-surface border border-line rounded-xl overflow-hidden">
          <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
            <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">{t.screen8.trajectoryTitle}</h2>
            <span className="text-[11.5px] sm:text-[12px] text-ink-muted">
              {activeScenario
                ? t.screen8.overlaying(activeScenarioDisplayLabel)
                : t.screen8.activeBaselinePlan}
            </span>
          </div>
          <div className="p-3 sm:p-5">
            <ProjectionChart
              baselineSeries={baselineSeries}
              scenarioSeries={activeScenario?.monthlySeries ?? null}
              targetAmount={activeScenario?.scenarioTarget ?? baseline.goalTarget}
              scenarioLabel={activeScenarioDisplayLabel || undefined}
            />
          </div>
        </section>

        <div className="lg:col-span-4 space-y-3.5 sm:space-y-5">
          <section className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line">
              <div className="text-[11px] font-medium text-ink-muted">
                {t.screen8.comparisonView(strategyView === baseline.strategyType)}
              </div>
              <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink mt-0.5">{comparisonCopy?.label}</h2>
            </div>
            {comparisonStrat ? (
              <div className="p-3.5 sm:p-5 space-y-3 sm:space-y-4">
                <AllocationStackedBar allocation={comparisonStrat.allocation} />
                <div className="pt-0.5 sm:pt-1 border-t border-line">
                  <SectionRow
                    label={t.screen8.projectedCorpusLabel}
                    value={formatINR(comparisonStrat.projectedCorpus)}
                  />
                  <SectionRow
                    label={t.screen8.fundedRatioLabel}
                    value={formatFundedRatio(comparisonStrat.fundedRatioPct)}
                  />
                  <SectionRow
                    label={t.screen8.riskScoreLabel}
                    value={comparisonStrat.riskScore.toFixed(1)}
                  />
                </div>
              </div>
            ) : null}
          </section>

          <section className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-accent shrink-0" strokeWidth={1.75} />
              <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">
                {t.screen8.emergencyReserveTitle}
              </h2>
            </div>
            <div className="p-3.5 sm:p-5">
              <EmergencyReserveBar
                current={engineResult.emergencyReserve.currentReserve}
                required={engineResult.emergencyReserve.requiredReserve}
                statusFlag={engineResult.emergencyReserve.statusFlag}
              />
            </div>
          </section>
        </div>
      </div>

      {/* Baseline plan version history */}
      <section className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line">
          <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">{t.screen8.historyTitle}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px] border-collapse min-w-[560px]">
            <thead>
              <tr className="border-b border-line bg-surface-subtle text-ink-muted text-left">
                <th className="py-2.5 pl-5 pr-4 font-medium">{t.screen8.colVersion}</th>
                <th className="py-2.5 px-4 font-medium">{t.screen8.colStrategy}</th>
                <th className="py-2.5 px-4 font-medium">{t.screen8.colAllocation}</th>
                <th className="py-2.5 px-4 font-medium text-right">{t.screen8.colContribution}</th>
                <th className="py-2.5 px-4 font-medium text-right">{t.screen8.colProjected}</th>
                <th className="py-2.5 pl-4 pr-5 font-medium">{t.screen8.colNote}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              {[...baselineHistory].reverse().map((v) => (
                <tr key={v.version} className="hover:bg-surface-subtle/50">
                  <td className="py-2.5 pl-5 pr-4 text-ink font-semibold">v{v.version}</td>
                  <td className="py-2.5 px-4 text-ink-secondary">
                    {v.strategyType === 'risk_minimisation'
                      ? t.common.riskMinShort
                      : t.common.goalAchievement}
                  </td>
                  <td className="py-2.5 px-4 text-ink-secondary">
                    {v.allocation.savingsPct}/{v.allocation.debtPct}/{v.allocation.equityPct}
                  </td>
                  <td className="py-2.5 px-4 text-right text-ink">
                    {formatINR(v.monthlyContribution)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-medium text-ink">
                    {formatINR(v.projectedCorpus)}
                  </td>
                  <td className="py-2.5 pl-4 pr-5 text-ink-muted">
                    {translateBaselineNote(v.note, language)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
