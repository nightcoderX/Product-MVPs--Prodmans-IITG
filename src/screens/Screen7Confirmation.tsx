import { CheckCircle2, Info, ShieldCheck } from 'lucide-react';
import { AllocationDonut } from '../components/Charts';
import { SectionRow } from '../components/FormFields';
import { BTN_PRIMARY, BTN_SECONDARY, PageHeader } from '../components/ui';
import {
  formatFundedRatio,
  formatINR,
  formatRatePct,
  formatTargetDate,
} from '../engine/format';
import type {
  CanonicalInputs,
  FeasibilityResult,
  StrategyType,
} from '../engine/types';
import { useLanguage } from '../i18n';
import { translateStrategyDescription } from '../i18n/translations';

export function Screen7Confirmation(props: {
  inputs: CanonicalInputs;
  result: FeasibilityResult;
  proposedStrategy: StrategyType;
  proposedCustomMixId: string | null;
  onConfirmPlan: () => void;
  onEditPlan: () => void;
  onBack: () => void;
}) {
  const {
    inputs,
    result,
    proposedStrategy,
    proposedCustomMixId,
    onConfirmPlan,
    onEditPlan,
    onBack,
  } = props;

  const { language, t } = useLanguage();
  const duration = inputs.goal.durationMonths ?? 24;
  const baseStrat =
    proposedStrategy === 'risk_minimisation'
      ? result.riskMinimisationStrategy
      : result.goalAchievementStrategy;
  const customMix = proposedCustomMixId
    ? result.eligibleAlternatives.find((a) => a.allocation.id === proposedCustomMixId)
    : null;
  const activeStrat = customMix ?? baseStrat;

  if (!activeStrat) {
    return (
      <div className="max-w-[760px] mx-auto space-y-6">
        <PageHeader
          title={t.screen7.noPlanTitle}
          subtitle={t.screen7.noPlanBody}
          compact
        />
        <button type="button" onClick={onBack} className={BTN_SECONDARY}>
          {t.common.back}
        </button>
      </div>
    );
  }

  const activeCopy = translateStrategyDescription(activeStrat, language);
  const contribDiff = activeStrat.requiredMonthlyContribution - result.affordableContribution;

  return (
    <div className="max-w-[960px] mx-auto space-y-3.5 sm:space-y-6">
      <PageHeader
        title={t.screen7.title}
        subtitle={t.screen7.subtitle}
        compact
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-start">
        <div className="lg:col-span-6 space-y-3.5 sm:space-y-5">
          <section className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line">
              <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">
                {t.screen7.goalSummaryTitle}
              </h2>
            </div>
            <div className="px-3.5 sm:px-5 py-0.5 sm:py-1">
              <SectionRow label={t.screen7.goalNameLabel} value={inputs.goal.name} />
              <SectionRow label={t.screen7.targetLabel} value={formatINR(result.goalTarget)} />
              <SectionRow
                label={t.screen7.goalDurationLabel}
                value={`${duration} ${t.common.months} (${formatTargetDate(duration)})`}
              />
            </div>
          </section>

          <section className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line">
              <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">
                {t.screen7.selectedStrategyTitle}
              </h2>
            </div>
            <div className="px-3.5 py-3 sm:px-5 sm:py-4 space-y-0.5 sm:space-y-1">
              <div className="text-[14px] sm:text-[15px] font-semibold text-ink">{activeCopy.label}</div>
              <p className="text-[12.5px] sm:text-[13px] text-ink-secondary leading-[1.45] sm:leading-[1.5]">
                {activeCopy.description}
              </p>
            </div>
          </section>

          <section className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line">
              <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">
                {t.screen7.contributionPlanTitle}
              </h2>
            </div>
            <div className="px-3.5 sm:px-5 py-0.5 sm:py-1">
              <SectionRow
                label={t.screen7.recommendedMonthlyLabel}
                value={formatINR(activeStrat.requiredMonthlyContribution)}
              />
              <SectionRow
                label={t.screen7.affordableMonthlyLabel}
                value={formatINR(result.affordableContribution)}
                highlight="accent"
              />
              <SectionRow
                label={t.screen7.differenceLabel}
                value={
                  Math.abs(contribDiff) < 0.5
                    ? '₹0'
                    : contribDiff > 0
                      ? t.screen7.shortPerMonth(formatINR(contribDiff))
                      : t.screen7.belowYourLimit(formatINR(Math.abs(contribDiff)))
                }
                highlight={contribDiff > 0.5 ? 'warning' : 'positive'}
              />
            </div>
          </section>
        </div>

        <div className="lg:col-span-6 space-y-3.5 sm:space-y-5">
          <section className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line">
              <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">
                {t.screen7.investmentAllocationTitle}
              </h2>
            </div>
            <div className="p-3.5 sm:p-5">
              <AllocationDonut allocation={activeStrat.allocation} compact />
            </div>
          </section>

          <section className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line">
              <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">
                {t.screen7.projectedOutcomeTitle}
              </h2>
            </div>
            <div className="px-3.5 sm:px-5 py-0.5 sm:py-1">
              <SectionRow
                label={t.screen7.projectedGoalValue}
                value={formatINR(activeStrat.projectedCorpus)}
                highlight="accent"
              />
              <SectionRow
                label={
                  activeStrat.fundingShortfall > 0.5
                    ? t.screen7.projectedShortfall
                    : t.screen7.projectedSurplus
                }
                value={
                  activeStrat.fundingShortfall > 0.5
                    ? formatINR(activeStrat.fundingShortfall)
                    : formatINR(activeStrat.fundingSurplus)
                }
                highlight={activeStrat.fundingShortfall > 0.5 ? 'danger' : 'positive'}
              />
              <SectionRow
                label={t.screen7.fundedRatio}
                sublabel={t.screen7.fundedRatioSub}
                value={formatFundedRatio(activeStrat.fundedRatioPct)}
              />
            </div>
          </section>

          <section className="bg-surface border border-line rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-line flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-accent shrink-0" strokeWidth={1.75} />
              <h2 className="text-[14px] font-semibold text-ink">
                {t.screen7.protectedReserveTitle}
              </h2>
            </div>
            <div className="px-5 py-1">
              <SectionRow
                label={t.screen7.requiredReserve}
                value={
                  result.emergencyReserve.statusFlag === 'REVIEW_REQUIRED'
                    ? 'REVIEW_REQUIRED'
                    : formatINR(result.emergencyReserve.requiredReserve)
                }
              />
              <SectionRow
                label={t.screen7.currentReserve}
                value={formatINR(result.emergencyReserve.currentReserve)}
              />
              <SectionRow
                label={t.screen7.shortfall}
                value={
                  result.emergencyReserve.statusFlag === 'REVIEW_REQUIRED'
                    ? t.common.skipped
                    : formatINR(result.emergencyReserve.shortfall)
                }
              />
            </div>
          </section>
        </div>
      </div>

      <div className="bg-surface-subtle border border-line rounded-xl px-4 py-3 text-[12px] text-ink-secondary leading-[1.5] flex items-start gap-2.5">
        <Info className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" strokeWidth={1.75} />
        <div className="space-y-0.5">
          <div className="font-semibold text-ink">{t.screen7.risksTitle}</div>
          <p>
            {t.screen7.risksBody(
              formatRatePct(inputs.savingsAnnualReturn, 1),
              formatRatePct(inputs.debtAnnualReturn, 1),
              formatRatePct(inputs.equityAnnualReturn, 1),
              formatRatePct(inputs.inflationAnnual, 1),
            )}
          </p>
        </div>
      </div>

      {/* Exact approved navigation: Edit Plan → Screen 6; Back → Screen 5 */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2 sm:gap-2.5 pt-0.5 sm:pt-1">
        <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-2.5">
          <button type="button" onClick={onBack} className={BTN_SECONDARY}>
            {t.common.back}
          </button>
          <button type="button" onClick={onEditPlan} className={BTN_SECONDARY}>
            {t.screen7.editPlan}
          </button>
        </div>
        <button type="button" onClick={onConfirmPlan} className={BTN_PRIMARY}>
          <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
          {t.screen7.confirmPlan}
        </button>
      </div>
    </div>
  );
}
