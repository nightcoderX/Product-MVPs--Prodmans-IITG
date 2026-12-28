import { useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquare, SlidersHorizontal } from 'lucide-react';
import { AllocationDonut } from '../components/Charts';
import { SectionRow } from '../components/FormFields';
import { BTN_PRIMARY, BTN_SECONDARY, ExpandableNote, PageHeader } from '../components/ui';
import {
  formatFundedRatio,
  formatINR,
  formatMixSummary,
  formatRatePct,
} from '../engine/format';
import type { FeasibilityResult, StrategyResult, StrategyType } from '../engine/types';
import { useLanguage } from '../i18n';
import { translatePauseMessage, translateStrategyDescription } from '../i18n/translations';

export function Screen6Strategies(props: {
  result: FeasibilityResult;
  selectedStrategy: StrategyType;
  selectedCustomMixId: string | null;
  onSelectStrategy: (strategy: StrategyType, customMixId?: string | null) => void;
  onConfirmSelection: () => void;
  onBack: () => void;
  onOpenGemini: () => void;
}) {
  const {
    result,
    selectedStrategy,
    selectedCustomMixId,
    onSelectStrategy,
    onConfirmSelection,
    onBack,
    onOpenGemini,
  } = props;

  const { language, t } = useLanguage();
  const [showAlternatives, setShowAlternatives] = useState(false);

  const ga = result.goalAchievementStrategy;
  const rm = result.riskMinimisationStrategy;

  if (result.paused || !ga || !rm) {
    return (
      <div className="max-w-[760px] mx-auto space-y-6">
        <PageHeader
          title={t.screen6.unavailableTitle}
          subtitle={translatePauseMessage(result.pauseReason, result.pauseMessage, language)}
          compact
        />
        <button type="button" onClick={onBack} className={BTN_SECONDARY}>
          {t.screen6.backToFeasibility}
        </button>
      </div>
    );
  }

  const baseActive: StrategyResult = selectedStrategy === 'risk_minimisation' ? rm : ga;
  const customMix = selectedCustomMixId
    ? result.eligibleAlternatives.find((a) => a.allocation.id === selectedCustomMixId)
    : null;
  const displayed: StrategyResult = customMix ?? baseActive;
  const displayedCopy = translateStrategyDescription(displayed, language);

  const riskDelta = ga.riskScore - rm.riskScore;
  const corpusDelta = ga.projectedCorpus - rm.projectedCorpus;

  return (
    <div className="max-w-[1040px] mx-auto space-y-3.5 sm:space-y-6">
      <PageHeader
        title={t.screen6.title}
        subtitle={t.screen6.subtitle}
        rightSlot={
          <div
            className="grid grid-cols-2 sm:inline-flex p-0.5 rounded-lg bg-surface-subtle border border-line w-full sm:w-auto shrink-0"
            role="group"
            aria-label={t.screen6.selectorAria}
          >
            <button
              type="button"
              aria-pressed={selectedStrategy === 'goal_achievement' && !selectedCustomMixId}
              onClick={() => onSelectStrategy('goal_achievement', null)}
              className={`px-2 sm:px-3.5 py-1.5 text-[11.5px] sm:text-[12px] font-semibold leading-tight text-center rounded-md transition-all sm:whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                selectedStrategy === 'goal_achievement' && !selectedCustomMixId
                  ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(18,22,25,0.06)] border border-line'
                  : 'text-ink-secondary hover:text-ink border border-transparent'
              }`}
            >
              {t.common.goalAchievement}
            </button>
            <button
              type="button"
              aria-pressed={selectedStrategy === 'risk_minimisation' && !selectedCustomMixId}
              onClick={() => onSelectStrategy('risk_minimisation', null)}
              className={`px-2 sm:px-3.5 py-1.5 text-[11.5px] sm:text-[12px] font-semibold leading-tight text-center rounded-md transition-all sm:whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                selectedStrategy === 'risk_minimisation' && !selectedCustomMixId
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

      {/* Main selected strategy panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
        <section className="lg:col-span-6 bg-surface border border-line rounded-xl p-3.5 sm:p-6 flex flex-col justify-between gap-4 sm:gap-6">
          <div className="space-y-1 sm:space-y-1.5">
            <div className="text-[11.5px] sm:text-[12px] font-medium text-accent">
              {customMix
                ? t.screen6.proposedAltLabel
                : selectedStrategy === 'goal_achievement'
                  ? t.screen6.strategyALabel
                  : t.screen6.strategyBLabel}
            </div>
            <h2 className="text-[17px] sm:text-[20px] font-semibold tracking-[-0.02em] text-ink">
              {displayedCopy.label}
            </h2>
            <p className="text-[12.5px] sm:text-[13px] text-ink-secondary leading-[1.45] sm:leading-[1.5]">
              {displayedCopy.description}
            </p>
          </div>

          <AllocationDonut
            allocation={displayed.allocation}
            corpusAmount={result.currentGoalCorpus}
          />
        </section>

        <section className="lg:col-span-6 bg-surface border border-line rounded-xl overflow-hidden flex flex-col">
          <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line">
            <h3 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">
              {t.screen6.projectedMetricsTitle}
            </h3>
          </div>
          <div className="px-3.5 sm:px-5 py-0.5 sm:py-1 flex-1">
            <SectionRow
              label={t.screen6.targetGoalAmount}
              value={formatINR(displayed.targetAmount)}
            />
            <SectionRow
              label={t.screen6.projectedGoalCorpus}
              value={formatINR(displayed.projectedCorpus)}
              highlight="accent"
            />
            <SectionRow
              label={t.screen6.fundedRatio}
              sublabel={t.screen6.notProbability}
              value={formatFundedRatio(displayed.fundedRatioPct)}
            />
            <SectionRow
              label={
                displayed.fundingShortfall > 0.5
                  ? t.screen6.projectedShortfall
                  : t.screen6.projectedSurplus
              }
              value={
                displayed.fundingShortfall > 0.5
                  ? formatINR(displayed.fundingShortfall)
                  : formatINR(displayed.fundingSurplus)
              }
              highlight={displayed.fundingShortfall > 0.5 ? 'danger' : 'positive'}
            />
            <SectionRow
              label={t.screen6.reqMonthlyContrib}
              value={formatINR(displayed.requiredMonthlyContribution)}
            />
            <SectionRow
              label={t.screen6.currentAffordableContrib}
              value={formatINR(displayed.monthlyContributionUsed)}
            />
            <SectionRow
              label={t.screen6.expectedAnnualReturn}
              value={formatRatePct(displayed.allocation.expectedAnnualReturn, 2)}
            />
            <SectionRow
              label={t.screen6.riskScoreVsLimit}
              sublabel={
                result.risk.emergencyFundFlag === 'REVIEW_REQUIRED'
                  ? t.screen6.reviewRequiredCapOnly
                  : t.screen6.maxPermittedRisk
              }
              value={`${displayed.riskScore.toFixed(1)} / ${result.risk.permittedRiskScore ?? '—'}`}
            />
          </div>

          <div className="px-3.5 sm:px-5 py-2 bg-surface-subtle/50 border-t border-line">
            <ExpandableNote label={t.common.howThisWorks} variant="inline">
              <p>{t.screen6.previewOnlyNote}</p>
            </ExpandableNote>
          </div>
        </section>
      </div>

      {/* Trade-off comparison strip */}
      <section className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line">
          <h3 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">{t.screen6.sideBySideTitle}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px] border-collapse min-w-[560px]">
            <thead>
              <tr className="border-b border-line bg-surface-subtle text-[12px] text-ink-muted text-left">
                <th className="py-2.5 pl-5 pr-4 font-medium">{t.screen6.colStrategy}</th>
                <th className="py-2.5 px-4 font-medium">{t.screen6.colAllocation}</th>
                <th className="py-2.5 px-4 font-medium text-right">{t.screen6.colRiskScore}</th>
                <th className="py-2.5 px-4 font-medium text-right">
                  {t.screen6.colProjectedCorpus}
                </th>
                <th className="py-2.5 pl-4 pr-5 font-medium text-right">
                  {t.screen6.colFundedRatio}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              {[ga, rm].map((strat) => (
                <tr key={strat.strategyType} className="hover:bg-surface-subtle/50">
                  <td className="py-3 pl-5 pr-4 font-semibold text-ink">
                    {translateStrategyDescription(strat, language).label}
                  </td>
                  <td className="py-3 px-4 text-ink-secondary">
                    {formatMixSummary(strat.allocation)}
                  </td>
                  <td className="py-3 px-4 text-right text-ink">{strat.riskScore.toFixed(1)}</td>
                  <td className="py-3 px-4 text-right font-medium text-ink">
                    {formatINR(strat.projectedCorpus)}
                  </td>
                  <td className="py-3 pl-4 pr-5 text-right font-medium text-ink">
                    {formatFundedRatio(strat.fundedRatioPct)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-line bg-surface-subtle/60 text-[12px] text-ink-secondary leading-[1.45]">
          {t.screen6.tradeoffSummary(
            formatINR(Math.abs(corpusDelta)),
            corpusDelta >= 0 ? 'more' : 'less',
            Math.abs(riskDelta).toFixed(1),
          )}
        </div>
      </section>

      {/* Explore alternatives */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setShowAlternatives((prev) => !prev)}
          className={BTN_SECONDARY}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
          {showAlternatives ? t.screen6.hideAlternatives : t.screen6.exploreAlternatives}
          {showAlternatives ? (
            <ChevronUp className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.75} />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.75} />
          )}
        </button>

        {showAlternatives ? (
          <div className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-line flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5">
              <h3 className="text-[14px] font-semibold text-ink">
                {t.screen6.otherEligibleTitle}
              </h3>
              <span className="text-[12px] text-ink-muted tabular-nums">
                {t.screen6.allMixesLimit(String(result.risk.permittedRiskScore ?? '—'))}
              </span>
            </div>
            {result.eligibleAlternatives.length === 0 ? (
              <p className="px-5 py-4 text-[13px] text-ink-muted">
                {t.screen6.noAdditionalMixes}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-[13px] border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-line bg-surface-subtle text-[12px] text-ink-muted text-left">
                      <th className="py-2.5 pl-5 pr-4 font-medium">{t.screen6.colMix}</th>
                      <th className="py-2.5 px-4 font-medium text-right">{t.screen6.colRisk}</th>
                      <th className="py-2.5 px-4 font-medium text-right">
                        {t.screen6.colExpectedReturn}
                      </th>
                      <th className="py-2.5 px-4 font-medium text-right">
                        {t.screen6.colProjectedCorpus}
                      </th>
                      <th className="py-2.5 px-4 font-medium text-right">
                        {t.screen6.colFundedRatio}
                      </th>
                      <th className="py-2.5 pl-4 pr-5 font-medium text-right">
                        {t.screen6.colAction}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line tabular-nums">
                    {result.eligibleAlternatives.map((alt) => {
                      const active = selectedCustomMixId === alt.allocation.id;
                      return (
                        <tr
                          key={alt.allocation.id}
                          className={active ? 'bg-accent-soft/50' : 'hover:bg-surface-subtle/60'}
                        >
                          <td className="py-2.5 pl-5 pr-4 font-medium text-ink">
                            {alt.allocation.savingsPct}% / {alt.allocation.debtPct}% /{' '}
                            {alt.allocation.equityPct}%
                          </td>
                          <td className="py-2.5 px-4 text-right text-ink-secondary">
                            {alt.riskScore.toFixed(1)}
                          </td>
                          <td className="py-2.5 px-4 text-right text-ink-secondary">
                            {formatRatePct(alt.allocation.expectedAnnualReturn, 2)}
                          </td>
                          <td className="py-2.5 px-4 text-right font-medium text-ink">
                            {formatINR(alt.projectedCorpus)}
                          </td>
                          <td className="py-2.5 px-4 text-right text-ink">
                            {formatFundedRatio(alt.fundedRatioPct)}
                          </td>
                          <td className="py-2.5 pl-4 pr-5 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                onSelectStrategy(selectedStrategy, alt.allocation.id)
                              }
                              className={`text-[12px] font-semibold px-3 py-1 rounded-md border transition-colors cursor-pointer ${
                                active
                                  ? 'border-accent bg-accent-soft text-accent'
                                  : 'border-line-strong bg-surface text-ink hover:bg-surface-subtle'
                              }`}
                            >
                              {active ? t.screen6.selected : t.screen6.preview}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2 sm:gap-2.5 pt-0.5 sm:pt-1">
        <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-2.5">
          <button type="button" onClick={onBack} className={BTN_SECONDARY}>
            {t.common.back}
          </button>
          <button type="button" onClick={onOpenGemini} className={BTN_SECONDARY}>
            <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
            {t.common.askGemini}
          </button>
        </div>
        <button type="button" onClick={onConfirmSelection} className={BTN_PRIMARY}>
          {t.screen6.selectStrategy}
        </button>
      </div>
    </div>
  );
}
