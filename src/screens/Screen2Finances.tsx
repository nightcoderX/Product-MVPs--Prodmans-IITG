import { useState } from 'react';
import { CurrencyField, SectionRow } from '../components/FormFields';
import { BTN_PRIMARY, BTN_SECONDARY, ExpandableNote, NoticeBanner, PageHeader } from '../components/ui';
import { computeEmergencyReserve } from '../engine/financialEngine';
import { formatINR } from '../engine/format';
import { useLanguage } from '../i18n';
import type { FinancialPosition, UserProfile } from '../engine/types';

export function Screen2Finances(props: {
  profile: UserProfile;
  finances: FinancialPosition;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onUpdateFinances: (patch: Partial<FinancialPosition>) => void;
  onBack: () => void;
  onContinue: () => void;
  onSaveAndExit: () => void;
}) {
  const {
    profile,
    finances,
    onUpdateProfile,
    onUpdateFinances,
    onBack,
    onContinue,
    onSaveAndExit,
  } = props;
  const { t } = useLanguage();
  const [errorKeys, setErrorKeys] = useState<Record<string, boolean>>({});

  const errors: Record<string, string | undefined> = {
    income: errorKeys.income ? t.screen2.errIncome : undefined,
    expenses: errorKeys.expenses ? t.screen2.errExpenses : undefined,
    zeroExpenses: errorKeys.zeroExpenses ? t.screen2.errZeroExpenses : undefined,
    goalSavings: errorKeys.goalSavings ? t.screen2.errGoalSavings : undefined,
    goalInvestments: errorKeys.goalInvestments ? t.screen2.errGoalInvestments : undefined,
    emergency: errorKeys.emergency ? t.screen2.errEmergency : undefined,
    maxContribution: errorKeys.maxContribution ? t.screen2.errMaxContribution : undefined,
  };

  const income = profile.monthlyIncome;
  const expenses = finances.monthlyEssentialExpenses;
  const monthlySurplus = income !== null && expenses !== null ? income - expenses : null;
  const declaredMax = finances.declaredMaxContribution;
  // STRICT: Ca = min(Cmax, max(0, I - E))
  const affordable =
    monthlySurplus !== null && declaredMax !== null
      ? Math.min(declaredMax, Math.max(0, monthlySurplus))
      : null;

  const exceedsSurplus =
    monthlySurplus !== null && declaredMax !== null && declaredMax > Math.max(0, monthlySurplus);

  const reservePreview = computeEmergencyReserve(
    expenses,
    finances.currentEmergencySavings,
    profile.incomeStability,
    finances.confirmedZeroExpenses,
  );

  const validateAndContinue = () => {
    const next: Record<string, boolean> = {};
    if (profile.monthlyIncome === null || profile.monthlyIncome < 0) next.income = true;
    if (finances.monthlyEssentialExpenses === null || finances.monthlyEssentialExpenses < 0) {
      next.expenses = true;
    }
    if (finances.monthlyEssentialExpenses === 0 && !finances.confirmedZeroExpenses) {
      next.zeroExpenses = true;
    }
    if (finances.existingGoalSavings === null || finances.existingGoalSavings < 0) {
      next.goalSavings = true;
    }
    if (finances.existingGoalInvestments !== null && finances.existingGoalInvestments < 0) {
      next.goalInvestments = true;
    }
    if (finances.currentEmergencySavings === null || finances.currentEmergencySavings < 0) {
      next.emergency = true;
    }
    if (finances.declaredMaxContribution === null || finances.declaredMaxContribution < 0) {
      next.maxContribution = true;
    }

    setErrorKeys(next);
    if (Object.keys(next).length === 0) onContinue();
  };

  return (
    <div className="max-w-[960px] mx-auto space-y-3.5 sm:space-y-5">
      <PageHeader title={t.screen2.title} subtitle={t.screen2.subtitle} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-start">
        <div className="lg:col-span-7 bg-surface border border-line rounded-xl p-3.5 sm:p-6 space-y-3.5 sm:space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <CurrencyField
              id="fin-income"
              label={t.screen2.incomeLabel}
              required
              value={profile.monthlyIncome}
              onChange={(monthlyIncome) => onUpdateProfile({ monthlyIncome })}
              error={errors.income}
            />

            <CurrencyField
              id="fin-expenses"
              label={t.screen2.expensesLabel}
              required
              value={finances.monthlyEssentialExpenses}
              onChange={(monthlyEssentialExpenses) =>
                onUpdateFinances({
                  monthlyEssentialExpenses,
                  confirmedZeroExpenses:
                    monthlyEssentialExpenses === 0 ? finances.confirmedZeroExpenses : false,
                })
              }
              helper={t.screen2.expensesHelper}
              error={errors.expenses}
            />
          </div>

          {finances.monthlyEssentialExpenses === 0 ? (
            <div className="p-3 sm:p-4 rounded-xl border border-warning-line bg-warning-soft space-y-2 sm:space-y-2.5">
              <div className="text-[12px] font-semibold text-warning">
                {t.screen2.zeroExpensesTitle}
              </div>
              <p className="text-[12px] text-ink-secondary leading-relaxed">
                {t.screen2.zeroExpensesBody}
              </p>
              <label className="flex items-start gap-2.5 text-[12px] text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={finances.confirmedZeroExpenses}
                  onChange={(e) =>
                    onUpdateFinances({ confirmedZeroExpenses: e.target.checked })
                  }
                  className="mt-0.5 w-4 h-4 accent-accent"
                />
                <span>{t.screen2.zeroExpensesCheckbox}</span>
              </label>
              {errors.zeroExpenses ? (
                <p role="alert" className="text-[12px] text-danger font-medium">
                  {errors.zeroExpenses}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-3 sm:pt-4 border-t border-line">
            <CurrencyField
              id="fin-goal-savings"
              label={t.screen2.goalSavingsLabel}
              required
              value={finances.existingGoalSavings}
              onChange={(existingGoalSavings) => onUpdateFinances({ existingGoalSavings })}
              helper={t.screen2.goalSavingsHelper}
              error={errors.goalSavings}
            />
            <CurrencyField
              id="fin-goal-investments"
              label={t.screen2.goalInvestmentsLabel}
              optionalNote={t.screen2.goalInvestmentsOptional}
              value={finances.existingGoalInvestments}
              onChange={(existingGoalInvestments) =>
                onUpdateFinances({ existingGoalInvestments })
              }
              helper={t.screen2.goalInvestmentsHelper}
              error={errors.goalInvestments}
            />
          </div>

          <div className="pt-3 sm:pt-4 border-t border-line space-y-3 sm:space-y-4">
            <CurrencyField
              id="fin-emergency"
              label={t.screen2.emergencyLabel}
              required
              value={finances.currentEmergencySavings}
              onChange={(currentEmergencySavings) =>
                onUpdateFinances({ currentEmergencySavings })
              }
              helper={t.screen2.emergencyHelper}
              error={errors.emergency}
            />

            <div className="space-y-2">
              <CurrencyField
                id="fin-max-contrib"
                label={t.screen2.maxContribLabel}
                required
                value={finances.declaredMaxContribution}
                onChange={(declaredMaxContribution) =>
                  onUpdateFinances({ declaredMaxContribution })
                }
                helper={t.screen2.maxContribHelper}
                error={errors.maxContribution}
              />

              {finances.declaredMaxContribution === 0 ? (
                <p className="text-[12px] text-warning leading-snug">
                  {t.screen2.zeroContribWarning}
                </p>
              ) : null}

              {exceedsSurplus ? (
                <NoticeBanner tone="warning">
                  {t.screen2.exceedsSurplusWarning(formatINR(monthlySurplus))}
                </NoticeBanner>
              ) : null}
            </div>
          </div>
        </div>

        {/* Right column: Compact live preview & Emergency Fund Floor */}
        <aside className="lg:col-span-5 space-y-3 sm:space-y-4">
          <div className="bg-surface border border-line rounded-xl p-3.5 sm:p-5 space-y-0.5 sm:space-y-1">
            <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink pb-1.5 sm:pb-2 border-b border-line">
              {t.screen2.livePreviewTitle}
            </h2>
            <SectionRow
              label={t.screen2.monthlySurplusLabel}
              sublabel={t.screen2.monthlySurplusSublabel}
              value={monthlySurplus !== null ? formatINR(monthlySurplus) : '—'}
              highlight={monthlySurplus !== null && monthlySurplus < 0 ? 'danger' : 'default'}
            />
            <SectionRow
              label={t.screen2.affordableContribLabel}
              sublabel={t.screen2.affordableContribSublabel}
              value={affordable !== null ? formatINR(affordable) : '—'}
              highlight="accent"
            />
            <SectionRow
              label={t.screen2.requiredReserveLabel}
              sublabel={
                reservePreview.requiredMonths
                  ? t.screen2.monthsCoverage(reservePreview.requiredMonths)
                  : undefined
              }
              value={
                reservePreview.statusFlag === 'REVIEW_REQUIRED'
                  ? 'REVIEW_REQUIRED'
                  : formatINR(reservePreview.requiredReserve)
              }
              highlight={reservePreview.statusFlag === 'REVIEW_REQUIRED' ? 'warning' : 'default'}
            />
            <SectionRow
              label={t.screen2.reserveShortfallLabel}
              value={
                reservePreview.statusFlag === 'REVIEW_REQUIRED'
                  ? t.common.skipped
                  : formatINR(reservePreview.shortfall)
              }
              highlight={reservePreview.statusFlag === 'SHORTFALL' ? 'warning' : 'default'}
            />
          </div>

          <ExpandableNote label={t.common.howThisWorks}>
            <div className="font-semibold text-ink pt-1.5">{t.screen2.efFloorTitle}</div>
            <p>{t.screen2.efFloorBody}</p>
            <div className="text-ink-muted space-y-0.5 pt-1 border-t border-line/70">
              <div>{t.screen2.efFloor3m}</div>
              <div>{t.screen2.efFloor4m}</div>
              <div>{t.screen2.efFloor6m}</div>
            </div>
            <p className="pt-1 border-t border-line/70 text-ink-muted">{t.screen2.incomeHelper}</p>
          </ExpandableNote>
        </aside>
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
        <button type="button" onClick={validateAndContinue} className={BTN_PRIMARY}>
          {t.common.continue}
        </button>
      </div>
    </div>
  );
}
