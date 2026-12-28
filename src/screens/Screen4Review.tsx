import { useState } from 'react';
import { SectionRow } from '../components/FormFields';
import { BTN_PRIMARY, BTN_SECONDARY, NoticeBanner, PageHeader } from '../components/ui';
import { computeEmergencyReserve } from '../engine/financialEngine';
import { formatINR } from '../engine/format';
import { useLanguage } from '../i18n';
import {
  translateEmployment,
  translateGoalCategory,
  translateRiskPreference,
  translateStability,
} from '../i18n/translations';
import type { CanonicalInputs, ScreenId } from '../engine/types';

export function Screen4Review(props: {
  inputs: CanonicalInputs;
  onEdit: (screen: ScreenId) => void;
  onBack: () => void;
  onConfirmAndCalculate: () => void;
  onSaveAndExit: () => void;
}) {
  const { inputs, onEdit, onBack, onConfirmAndCalculate, onSaveAndExit } = props;
  const { language, t } = useLanguage();
  const [calculating, setCalculating] = useState(false);

  const reserve = computeEmergencyReserve(
    inputs.finances.monthlyEssentialExpenses,
    inputs.finances.currentEmergencySavings,
    inputs.profile.incomeStability,
    inputs.finances.confirmedZeroExpenses,
  );

  const employmentDisplay =
    inputs.profile.employmentCategory === 'Other'
      ? inputs.profile.employmentOther || translateEmployment('Other', language)
      : translateEmployment(inputs.profile.employmentCategory, language);

  const handleConfirm = () => {
    setCalculating(true);
    window.setTimeout(() => {
      onConfirmAndCalculate();
      setCalculating(false);
    }, 280);
  };

  return (
    <div className="max-w-[920px] mx-auto space-y-3.5 sm:space-y-5">
      <PageHeader title={t.screen4.title} subtitle={t.screen4.subtitle} />

      {inputs.profile.monthlyIncome === 0 ? (
        <NoticeBanner tone="warning">{t.screen4.zeroIncomeWarning}</NoticeBanner>
      ) : null}

      {inputs.finances.monthlyEssentialExpenses === 0 && inputs.finances.confirmedZeroExpenses ? (
        <NoticeBanner tone="warning">{t.screen4.zeroExpensesWarning}</NoticeBanner>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 items-start">
        <section className="bg-surface border border-line rounded-xl p-3.5 sm:p-5 space-y-0.5 sm:space-y-1">
          <div className="flex items-center justify-between gap-2 pb-1.5 sm:pb-2 border-b border-line">
            <h2 className="text-[14px] font-semibold text-ink">{t.screen4.basicProfileTitle}</h2>
            <button
              type="button"
              onClick={() => onEdit('screen_0')}
              className="text-[12px] font-semibold text-accent hover:underline cursor-pointer"
            >
              {t.screen4.editProfile}
            </button>
          </div>
          <SectionRow label={t.screen4.nameLabel} value={inputs.profile.name || '—'} />
          <SectionRow label={t.screen4.ageLabel} value={inputs.profile.age ?? '—'} />
          <SectionRow label={t.screen4.employmentLabel} value={employmentDisplay} />
          <SectionRow
            label={t.screen4.incomeLabel}
            value={formatINR(inputs.profile.monthlyIncome)}
          />
          <SectionRow
            label={t.screen4.stabilityLabel}
            value={translateStability(inputs.profile.incomeStability, language)}
          />
        </section>

        <section className="bg-surface border border-line rounded-xl p-3.5 sm:p-5 space-y-0.5 sm:space-y-1">
          <div className="flex items-center justify-between gap-2 pb-1.5 sm:pb-2 border-b border-line">
            <h2 className="text-[14px] font-semibold text-ink">{t.screen4.goalDetailsTitle}</h2>
            <button
              type="button"
              onClick={() => onEdit('screen_1')}
              className="text-[12px] font-semibold text-accent hover:underline cursor-pointer"
            >
              {t.screen4.editGoal}
            </button>
          </div>
          <SectionRow
            label={t.screen4.goalCategoryLabel}
            value={
              inputs.goal.category === 'Custom'
                ? inputs.goal.customCategory || translateGoalCategory('Custom', language)
                : translateGoalCategory(inputs.goal.category, language)
            }
          />
          <SectionRow label={t.screen4.goalNameLabel} value={inputs.goal.name || '—'} />
          <SectionRow
            label={t.screen4.currentCostLabel}
            value={formatINR(inputs.goal.currentCost)}
          />
          <SectionRow
            label={t.screen4.targetDurationLabel}
            value={
              inputs.goal.durationMonths
                ? `${inputs.goal.durationMonths} ${t.common.months}`
                : '—'
            }
          />
        </section>

        <section className="bg-surface border border-line rounded-xl p-3.5 sm:p-5 space-y-0.5 sm:space-y-1">
          <div className="flex items-center justify-between gap-2 pb-1.5 sm:pb-2 border-b border-line">
            <h2 className="text-[14px] font-semibold text-ink">
              {t.screen4.financialPositionTitle}
            </h2>
            <button
              type="button"
              onClick={() => onEdit('screen_2')}
              className="text-[12px] font-semibold text-accent hover:underline cursor-pointer"
            >
              {t.screen4.editFinances}
            </button>
          </div>
          <SectionRow
            label={t.screen4.incomeLabel}
            value={formatINR(inputs.profile.monthlyIncome)}
          />
          <SectionRow
            label={t.screen4.expensesLabel}
            value={formatINR(inputs.finances.monthlyEssentialExpenses)}
          />
          <SectionRow
            label={t.screen4.goalSavingsLabel}
            value={formatINR(inputs.finances.existingGoalSavings)}
          />
          <SectionRow
            label={t.screen4.goalInvestmentsLabel}
            value={formatINR(inputs.finances.existingGoalInvestments ?? 0)}
          />
          <SectionRow
            label={t.screen4.emergencySavingsLabel}
            value={formatINR(inputs.finances.currentEmergencySavings)}
          />
          <SectionRow
            label={t.screen4.declaredMaxLabel}
            value={formatINR(inputs.finances.declaredMaxContribution)}
          />
        </section>

        <div className="space-y-3 sm:space-y-4">
          <section className="bg-surface border border-line rounded-xl p-3.5 sm:p-5 space-y-0.5 sm:space-y-1">
            <h2 className="text-[14px] font-semibold text-ink pb-1.5 sm:pb-2 border-b border-line">
              {t.screen4.emergencyReserveTitle}
            </h2>
            <SectionRow
              label={t.screen4.requiredReserveLabel}
              value={
                reserve.statusFlag === 'REVIEW_REQUIRED'
                  ? 'REVIEW_REQUIRED'
                  : formatINR(reserve.requiredReserve)
              }
              highlight={reserve.statusFlag === 'REVIEW_REQUIRED' ? 'warning' : 'default'}
            />
            <SectionRow
              label={t.screen4.emergencySavingsLabel}
              value={formatINR(reserve.currentReserve)}
            />
            <SectionRow
              label={t.screen4.reserveShortfallLabel}
              value={
                reserve.statusFlag === 'REVIEW_REQUIRED'
                  ? t.common.skipped
                  : formatINR(reserve.shortfall)
              }
              highlight={reserve.statusFlag === 'SHORTFALL' ? 'warning' : 'default'}
            />
          </section>

          <section className="bg-surface border border-line rounded-xl p-3.5 sm:p-5 space-y-0.5 sm:space-y-1">
            <div className="flex items-center justify-between gap-2 pb-1.5 sm:pb-2 border-b border-line">
              <h2 className="text-[14px] font-semibold text-ink">{t.screen4.riskProfileTitle}</h2>
              <button
                type="button"
                onClick={() => onEdit('screen_3')}
                className="text-[12px] font-semibold text-accent hover:underline cursor-pointer"
              >
                {t.screen4.editRiskProfile}
              </button>
            </div>
            <SectionRow
              label={t.screen4.stabilityLabel}
              value={translateStability(inputs.profile.incomeStability, language)}
            />
            <SectionRow
              label={t.screen4.investmentPreferenceLabel}
              value={translateRiskPreference(inputs.risk.riskPreference, language)}
            />
          </section>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2 sm:gap-2.5 pt-0.5 sm:pt-1">
        <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-2.5">
          <button type="button" onClick={onBack} className={BTN_SECONDARY}>
            {t.common.back}
          </button>
          <button type="button" onClick={onSaveAndExit} className={BTN_SECONDARY}>
            {t.common.saveAndExit}
          </button>
        </div>
        <button
          type="button"
          disabled={calculating}
          onClick={handleConfirm}
          className={BTN_PRIMARY}
        >
          {calculating ? t.screen4.confirmCalculating : t.screen4.confirmAndCalculate}
        </button>
      </div>
    </div>
  );
}
