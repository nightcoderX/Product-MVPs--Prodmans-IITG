import { AlertTriangle, CheckCircle2, MessageSquare, ShieldCheck } from 'lucide-react';
import { EmergencyReserveBar } from '../components/Charts';
import { SectionRow } from '../components/FormFields';
import { BTN_PRIMARY, BTN_SECONDARY, ExpandableNote, KpiStrip, NoticeBanner, PageHeader } from '../components/ui';
import {
  formatFundedRatio,
  formatINR,
  formatRatePct,
  formatTargetDate,
} from '../engine/format';
import { useLanguage } from '../i18n';
import {
  translateAdjustment,
  translateAffordabilityStatus,
  translateEmergencyMessage,
  translateFeasibilityReason,
  translateFeasibilityStatus,
  translatePauseMessage,
} from '../i18n/translations';
import type { CanonicalInputs, FeasibilityResult, ScreenId } from '../engine/types';

export function Screen5Feasibility(props: {
  inputs: CanonicalInputs;
  result: FeasibilityResult;
  onContinueToStrategies: () => void;
  onEditInputs: (screen: ScreenId) => void;
  onOpenGemini: () => void;
}) {
  const { inputs, result, onContinueToStrategies, onEditInputs, onOpenGemini } = props;
  const { language, t } = useLanguage();
  const duration = inputs.goal.durationMonths ?? 24;
  const ga = result.goalAchievementStrategy;

  if (result.paused) {
    return (
      <div className="max-w-[760px] mx-auto space-y-3.5 sm:space-y-6">
        <PageHeader
          title={t.screen5.pausedTitle}
          meta={
            <span>
              {inputs.goal.name || '—'} · {duration} {t.common.months}
            </span>
          }
          compact
        />

        <div className="bg-surface border border-warning-line rounded-xl overflow-hidden">
          <div className="px-3.5 py-3 sm:px-5 sm:py-4 bg-warning-soft border-b border-warning-line flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" strokeWidth={1.75} />
            <div className="space-y-1 min-w-0">
              <div className="text-[13px] font-semibold text-warning">
                {result.pauseReason === 'ZERO_INCOME'
                  ? t.screen5.monthlyIncomeRequired
                  : t.screen5.zeroExpensesConfirmNeeded}
              </div>
              <p className="text-[14px] text-ink leading-[1.5]">
                {translatePauseMessage(result.pauseReason, result.pauseMessage, language)}
              </p>
              <p className="text-[12px] text-ink-secondary leading-[1.45]">
                {t.screen5.pausedExplanation}
              </p>
            </div>
          </div>
          <div className="px-3.5 py-1.5 sm:px-5 sm:py-2 divide-y divide-line">
            <SectionRow
              label={t.screen5.targetLabel}
              sublabel={t.screen5.targetPausedSublabel(
                duration,
                (inputs.inflationAnnual * 100).toFixed(1),
              )}
              value={formatINR(result.goalTarget)}
            />
            <SectionRow
              label={t.screen5.currentCorpusLabel}
              sublabel={t.screen5.protectedExcluded}
              value={formatINR(result.currentGoalCorpus)}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() =>
              onEditInputs(result.pauseReason === 'ZERO_INCOME' ? 'screen_0' : 'screen_2')
            }
            className={BTN_PRIMARY}
          >
            {result.pauseReason === 'ZERO_INCOME'
              ? t.screen5.updateMonthlyIncome
              : t.screen5.reviewEssentialExpenses}
          </button>
          <button
            type="button"
            onClick={() => onEditInputs('screen_4')}
            className={BTN_SECONDARY}
          >
            {t.screen5.backToReview}
          </button>
          <button type="button" onClick={onOpenGemini} className={BTN_SECONDARY}>
            <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
            {t.common.askGemini}
          </button>
        </div>
      </div>
    );
  }

  const isAchievable = result.feasibilityStatus === 'Achievable';
  const isNeedsAdj = result.feasibilityStatus === 'Needs adjustment';
  const statusTone = isAchievable
    ? 'border-positive-line bg-positive-soft'
    : isNeedsAdj
      ? 'border-warning-line bg-warning-soft'
      : 'border-danger-line bg-danger-soft';
  const statusText = isAchievable
    ? 'text-positive'
    : isNeedsAdj
      ? 'text-warning'
      : 'text-danger';
  const StatusIcon = isAchievable ? CheckCircle2 : AlertTriangle;

  return (
    <div className="max-w-[1040px] mx-auto space-y-3.5 sm:space-y-6">
      <PageHeader
        title={t.screen5.title}
        subtitle={t.screen5.subtitle}
        rightSlot={
          <div className="text-[12px] text-ink-muted tabular-nums whitespace-nowrap shrink-0">
            {inputs.goal.name} · {duration} {t.common.months} · {formatTargetDate(duration)}
          </div>
        }
        compact
      />

      {result.risk.emergencyFundFlag === 'REVIEW_REQUIRED' ? (
        <NoticeBanner tone="warning">
          {t.screen5.zeroExpensesNotice(String(result.risk.permittedRiskScore ?? '—'))}
        </NoticeBanner>
      ) : null}

      <KpiStrip
        items={[
          {
            label: t.screen5.kpiTargetLabel,
            value: formatINR(result.goalTarget),
            sublabel: t.screen5.kpiTargetSub(formatRatePct(inputs.inflationAnnual, 1)),
          },
          {
            label: t.screen5.kpiCorpusLabel,
            value: formatINR(result.currentGoalCorpus),
            sublabel: t.screen5.kpiCorpusSub,
          },
          {
            label: t.screen5.kpiProjectedLabel,
            value: formatINR(ga?.projectedCorpus),
            sublabel: t.screen5.kpiProjectedSub(
              formatRatePct(ga?.allocation.expectedAnnualReturn, 2),
            ),
            tone: isAchievable ? 'positive' : 'default',
          },
          {
            label: t.screen5.kpiFundedRatioLabel,
            value: formatFundedRatio(ga?.fundedRatioPct),
            sublabel: t.screen5.kpiFundedRatioSub,
            tone: isAchievable ? 'positive' : isNeedsAdj ? 'warning' : 'danger',
          },
        ]}
      />

      {/* Feasibility status band */}
      <div className={`border rounded-xl p-3.5 sm:p-5 space-y-2 sm:space-y-3 ${statusTone}`}>
        <div className="flex items-start gap-2 sm:gap-2.5">
          <StatusIcon className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 mt-0.5 ${statusText}`} strokeWidth={1.75} />
          <div className="space-y-0.5 sm:space-y-1 min-w-0">
            <div className={`text-[11.5px] sm:text-[12px] font-semibold ${statusText}`}>
              {t.screen5.feasibilityStatusLabel}
            </div>
            <div className={`text-[17px] sm:text-[20px] font-semibold tracking-[-0.02em] leading-tight ${statusText}`}>
              {translateFeasibilityStatus(result.feasibilityStatus, language)}
            </div>
            <p className="text-[12.5px] sm:text-[13px] text-ink leading-[1.45] sm:leading-[1.5] max-w-[75ch] pt-0.5">
              {translateFeasibilityReason(
                result.feasibilityStatus,
                ga?.label ?? t.common.goalAchievement,
                duration,
                result.feasibilityReason,
                language,
              )}
            </p>
          </div>
        </div>

        {result.permittedAdjustments.length > 0 ? (
          <div className="pt-3 border-t border-black/10 space-y-1.5 pl-7">
            <div className="text-[12px] font-semibold text-ink">
              {t.screen5.permittedAdjustmentsTitle}
            </div>
            <ul className="space-y-1 text-[13px] text-ink leading-[1.45]">
              {result.permittedAdjustments.map((adj) => {
                const localized = translateAdjustment(adj, duration, language);
                return (
                  <li key={adj.type}>
                    <span className="font-semibold">{localized.title}:</span> {localized.detail}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
        {/* Contribution comparison */}
        <section className="lg:col-span-6 bg-surface border border-line rounded-xl overflow-hidden flex flex-col">
          <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line flex items-center justify-between">
            <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">
              {t.screen5.contribComparisonTitle}
            </h2>
          </div>
          <div className="px-3.5 sm:px-5 py-0.5 sm:py-1 flex-1">
            <SectionRow
              label={t.screen5.reqContribLabel}
              sublabel={t.screen5.reqContribSub(
                formatRatePct(ga?.allocation.expectedAnnualReturn, 2),
              )}
              value={formatINR(ga?.requiredMonthlyContribution)}
            />
            <SectionRow
              label={t.screen5.affordableContribLabel}
              sublabel={translateAffordabilityStatus(result.affordabilityStatus, language)}
              value={formatINR(result.affordableContribution)}
              highlight="accent"
            />
            <SectionRow
              label={t.screen5.projectedShortfallLabel}
              value={
                ga && ga.fundingShortfall > 0.5
                  ? formatINR(ga.fundingShortfall)
                  : t.screen5.noShortfall
              }
              highlight={ga && ga.fundingShortfall > 0.5 ? 'danger' : 'positive'}
            />
            {ga && ga.fundingSurplus > 0.5 ? (
              <SectionRow
                label={t.screen5.projectedSurplusLabel}
                value={formatINR(ga.fundingSurplus)}
                highlight="positive"
              />
            ) : null}
          </div>

          {result.exceedsDeclaredLimitWarning ? (
            <div className="px-5 py-3 bg-warning-soft border-t border-warning-line text-[12px] text-warning leading-[1.45]">
              {t.screen5.exceedsDeclaredWarning(
                formatINR(result.monthlySurplus),
                formatINR(result.affordableContribution),
              )}
            </div>
          ) : null}

          {result.referenceSavingsOnly && result.referenceDebtOnly ? (
            <div className="px-3.5 sm:px-5 py-2 border-t border-line bg-surface-subtle/50">
              <ExpandableNote label={t.common.calculationDetails} variant="inline">
                <div className="font-medium text-ink-secondary">{t.screen5.benchmarksTitle}</div>
                <div className="tabular-nums flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    {t.screen5.savingsOnly(
                      formatRatePct(inputs.savingsAnnualReturn, 1),
                      formatINR(result.referenceSavingsOnly.requiredMonthlyContribution),
                    )}
                  </span>
                  <span>
                    {t.screen5.debtOnly(
                      formatRatePct(inputs.debtAnnualReturn, 1),
                      formatINR(result.referenceDebtOnly.requiredMonthlyContribution),
                    )}
                  </span>
                  <span>
                    {t.screen5.equityOnly(
                      formatRatePct(inputs.equityAnnualReturn, 1),
                      formatINR(result.referenceEquityOnly?.requiredMonthlyContribution),
                    )}
                  </span>
                </div>
                <div className="text-ink-muted pt-1">
                  {t.screen5.affordableContribSub(
                    translateAffordabilityStatus(result.affordabilityStatus, language),
                  )}
                </div>
              </ExpandableNote>
            </div>
          ) : null}
        </section>

        {/* Emergency reserve card */}
        <section className="lg:col-span-6 bg-surface border border-line rounded-xl overflow-hidden flex flex-col">
          <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-accent shrink-0" strokeWidth={1.75} />
            <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">
              {t.screen5.protectedReserveTitle}
            </h2>
          </div>
          <div className="p-3.5 sm:p-5 flex-1 flex flex-col gap-3 sm:gap-4">
            <EmergencyReserveBar
              current={result.emergencyReserve.currentReserve}
              required={result.emergencyReserve.requiredReserve}
              statusFlag={result.emergencyReserve.statusFlag}
            />
            <div className="border-t border-line pt-1">
              <SectionRow
                label={t.screen5.requiredReserveLabel}
                sublabel={
                  result.emergencyReserve.requiredMonths
                    ? t.screen5.monthsEssential(result.emergencyReserve.requiredMonths)
                    : undefined
                }
                value={
                  result.emergencyReserve.statusFlag === 'REVIEW_REQUIRED'
                    ? 'REVIEW_REQUIRED'
                    : formatINR(result.emergencyReserve.requiredReserve)
                }
                highlight={
                  result.emergencyReserve.statusFlag === 'REVIEW_REQUIRED' ? 'warning' : 'default'
                }
              />
              <SectionRow
                label={t.screen5.currentEmergencyLabel}
                value={formatINR(result.emergencyReserve.currentReserve)}
              />
              <SectionRow
                label={t.screen5.reserveShortfallLabel}
                value={
                  result.emergencyReserve.statusFlag === 'REVIEW_REQUIRED'
                    ? t.common.skipped
                    : formatINR(result.emergencyReserve.shortfall)
                }
                highlight={
                  result.emergencyReserve.statusFlag === 'SHORTFALL' ? 'warning' : 'default'
                }
              />
            </div>
            <p className="text-[12px] text-ink-muted leading-[1.45] mt-auto">
              {translateEmergencyMessage(
                result.emergencyReserve.statusFlag,
                inputs.finances.confirmedZeroExpenses,
                result.emergencyReserve.message,
                language,
              )}
            </p>
          </div>
        </section>
      </div>

      {/* Assumptions note (expandable to reduce clutter) */}
      <ExpandableNote label={t.common.importantAssumptions}>
        <div className="font-semibold text-ink pt-1.5">{t.screen5.assumptionsTitle}</div>
        <p>
          {t.screen5.assumptionsBody(
            formatRatePct(inputs.savingsAnnualReturn, 1),
            formatRatePct(inputs.debtAnnualReturn, 1),
            formatRatePct(inputs.equityAnnualReturn, 1),
            formatRatePct(inputs.inflationAnnual, 1),
          )}
        </p>
      </ExpandableNote>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2 sm:gap-2.5 pt-0.5 sm:pt-1">
        <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => onEditInputs('screen_4')}
            className={BTN_SECONDARY}
          >
            {t.screen5.editInputs}
          </button>
          <button type="button" onClick={onOpenGemini} className={BTN_SECONDARY}>
            <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
            {t.common.askGemini}
          </button>
        </div>
        <button type="button" onClick={onContinueToStrategies} className={BTN_PRIMARY}>
          {t.screen5.continueToStrategies}
        </button>
      </div>
    </div>
  );
}
