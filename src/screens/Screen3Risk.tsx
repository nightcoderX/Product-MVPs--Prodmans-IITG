import { useState, type ReactNode } from 'react';
import { Activity, AlertCircle, Scale, Shield, ShieldCheck, TrendingUp } from 'lucide-react';
import { OptionCard } from '../components/FormFields';
import { BTN_PRIMARY, BTN_SECONDARY, ExpandableNote, PageHeader } from '../components/ui';
import { useLanguage } from '../i18n';
import type { IncomeStabilityCanonical, RiskPreference } from '../engine/types';

const STABILITY_KEYS: IncomeStabilityCanonical[] = [
  'very_predictable',
  'mostly_predictable',
  'varies_significantly',
];

const RISK_KEYS: RiskPreference[] = ['protect', 'balance', 'growth'];

const STABILITY_ICONS: Record<IncomeStabilityCanonical, ReactNode> = {
  very_predictable: <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />,
  mostly_predictable: <Activity className="w-4 h-4" strokeWidth={1.75} />,
  varies_significantly: <AlertCircle className="w-4 h-4" strokeWidth={1.75} />,
};

const RISK_ICONS: Record<RiskPreference, ReactNode> = {
  protect: <Shield className="w-4 h-4" strokeWidth={1.75} />,
  balance: <Scale className="w-4 h-4" strokeWidth={1.75} />,
  growth: <TrendingUp className="w-4 h-4" strokeWidth={1.75} />,
};

export function Screen3Risk(props: {
  incomeStability: IncomeStabilityCanonical | null;
  riskPreference: RiskPreference | null;
  onUpdateStability: (val: IncomeStabilityCanonical) => void;
  onUpdatePreference: (val: RiskPreference) => void;
  onBack: () => void;
  onContinue: () => void;
  onSaveAndExit: () => void;
}) {
  const {
    incomeStability,
    riskPreference,
    onUpdateStability,
    onUpdatePreference,
    onBack,
    onContinue,
    onSaveAndExit,
  } = props;
  const { t } = useLanguage();
  const [errorKeys, setErrorKeys] = useState<Record<string, boolean>>({});

  const errors = {
    stability: errorKeys.stability ? t.screen3.errStability : undefined,
    preference: errorKeys.preference ? t.screen3.errPreference : undefined,
  };

  const validateAndContinue = () => {
    const next: Record<string, boolean> = {};
    if (!incomeStability) next.stability = true;
    if (!riskPreference) next.preference = true;
    setErrorKeys(next);
    if (Object.keys(next).length === 0) onContinue();
  };

  return (
    <div className="max-w-[780px] mx-auto space-y-3.5 sm:space-y-5">
      <PageHeader title={t.screen3.title} subtitle={t.screen3.subtitle} />

      <div className="bg-surface border border-line rounded-xl p-3.5 sm:p-6 space-y-4 sm:space-y-6">
        <div className="space-y-2 sm:space-y-2.5">
          <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">
            {t.screen3.stabilityQuestion}
            <span className="text-danger ml-0.5">*</span>
          </h2>
          <div className="space-y-1.5 sm:space-y-2">
            {STABILITY_KEYS.map((key) => (
              <OptionCard
                key={key}
                icon={STABILITY_ICONS[key]}
                selected={incomeStability === key}
                onClick={() => onUpdateStability(key)}
                title={t.screen3.stabilityChoices[key].title}
                description={t.screen3.stabilityChoices[key].description}
              />
            ))}
          </div>
          {errors.stability ? (
            <p role="alert" className="text-[12px] text-danger font-medium">
              {errors.stability}
            </p>
          ) : null}
        </div>

        <div className="space-y-2 sm:space-y-2.5 pt-3.5 sm:pt-5 border-t border-line">
          <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">
            {t.screen3.preferenceQuestion}
            <span className="text-danger ml-0.5">*</span>
          </h2>
          <div className="space-y-1.5 sm:space-y-2">
            {RISK_KEYS.map((key) => (
              <OptionCard
                key={key}
                icon={RISK_ICONS[key]}
                selected={riskPreference === key}
                onClick={() => onUpdatePreference(key)}
                title={t.screen3.riskPreferences[key].title}
                description={t.screen3.riskPreferences[key].description}
              />
            ))}
          </div>
          {errors.preference ? (
            <p role="alert" className="text-[12px] text-danger font-medium">
              {errors.preference}
            </p>
          ) : null}
        </div>
      </div>

      <ExpandableNote label={t.common.howThisWorks} variant="inline">
        <p>{t.screen3.stabilityHelper}</p>
      </ExpandableNote>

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
