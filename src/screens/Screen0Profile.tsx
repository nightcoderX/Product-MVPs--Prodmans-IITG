import { useState, type ReactNode } from 'react';
import { Activity, AlertCircle, ShieldCheck } from 'lucide-react';
import { CurrencyField, OptionCard, TextField } from '../components/FormFields';
import { BTN_PRIMARY, BTN_SECONDARY, ExpandableNote, NoticeBanner, PageHeader } from '../components/ui';
import { ENGINE_CONFIG } from '../engine/config';
import { useLanguage } from '../i18n';
import { translateEmployment, translatePauseMessage } from '../i18n/translations';
import type {
  EmploymentCategory,
  IncomeStabilityCanonical,
  UserProfile,
} from '../engine/types';

const EMPLOYMENT_OPTIONS: EmploymentCategory[] = [
  'Student',
  'Salaried',
  'Self-employed',
  'Business owner',
  'Freelancer / Gig worker',
  'Other',
];

const STABILITY_KEYS: IncomeStabilityCanonical[] = [
  'very_predictable',
  'mostly_predictable',
  'varies_significantly',
];

const STABILITY_ICONS: Record<IncomeStabilityCanonical, ReactNode> = {
  very_predictable: <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />,
  mostly_predictable: <Activity className="w-4 h-4" strokeWidth={1.75} />,
  varies_significantly: <AlertCircle className="w-4 h-4" strokeWidth={1.75} />,
};

export function Screen0Profile(props: {
  profile: UserProfile;
  onUpdate: (patch: Partial<UserProfile>) => void;
  onContinue: () => void;
  onSaveAndExit: () => void;
}) {
  const { profile, onUpdate, onContinue, onSaveAndExit } = props;
  const { language, t } = useLanguage();
  const [errorKeys, setErrorKeys] = useState<Record<string, boolean>>({});

  const errors: Record<string, string | undefined> = {
    name: errorKeys.name ? t.screen0.errName : undefined,
    age: errorKeys.age
      ? t.screen0.errAge(ENGINE_CONFIG.minAge, ENGINE_CONFIG.maxAge)
      : undefined,
    employment: errorKeys.employment ? t.screen0.errEmployment : undefined,
    employmentOther: errorKeys.employmentOther ? t.screen0.errEmploymentOther : undefined,
    income: errorKeys.income ? t.screen0.errIncome : undefined,
    stability: errorKeys.stability ? t.screen0.errStability : undefined,
  };

  const validateAndContinue = () => {
    const next: Record<string, boolean> = {};
    if (!profile.name.trim()) next.name = true;
    if (
      profile.age === null ||
      !Number.isInteger(profile.age) ||
      profile.age < ENGINE_CONFIG.minAge ||
      profile.age > ENGINE_CONFIG.maxAge
    ) {
      next.age = true;
    }
    if (!profile.employmentCategory) {
      next.employment = true;
    } else if (profile.employmentCategory === 'Other' && !profile.employmentOther.trim()) {
      next.employmentOther = true;
    }
    if (profile.monthlyIncome === null || profile.monthlyIncome < 0) {
      next.income = true;
    }
    if (!profile.incomeStability) {
      next.stability = true;
    }

    setErrorKeys(next);
    if (Object.keys(next).length === 0) {
      onContinue();
    }
  };

  return (
    <div className="max-w-[780px] mx-auto space-y-3.5 sm:space-y-5">
      <PageHeader title={t.screen0.title} subtitle={t.screen0.subtitle} />

      <div className="bg-surface border border-line rounded-xl p-3.5 sm:p-6 space-y-3.5 sm:space-y-5">
        <div className="grid grid-cols-12 sm:grid-cols-2 gap-3 sm:gap-5">
          <div className="col-span-8 sm:col-span-1">
            <TextField
              id="profile-name"
              label={t.screen0.nameLabel}
              required
              placeholder={t.screen0.namePlaceholder}
              value={profile.name}
              onChange={(name) => onUpdate({ name })}
              error={errors.name}
            />
          </div>

          <div className="col-span-4 sm:col-span-1 space-y-0.5 sm:space-y-1">
            <label htmlFor="profile-age" className="block text-[12.5px] sm:text-[13px] font-medium text-ink">
              {t.screen0.ageLabel}
              <span className="text-danger ml-0.5">*</span>
            </label>
            <input
              id="profile-age"
              type="text"
              inputMode="numeric"
              placeholder={`${ENGINE_CONFIG.minAge}–${ENGINE_CONFIG.maxAge}`}
              value={profile.age === null ? '' : String(profile.age)}
              onChange={(e) => {
                const raw = e.target.value.replace(/[^0-9]/g, '');
                if (raw === '') onUpdate({ age: null });
                else onUpdate({ age: Number(raw) });
              }}
              className={`w-full rounded-lg border px-3 py-1.5 sm:py-2 text-[14px] font-medium tabular-nums text-ink bg-surface min-h-[38px] sm:min-h-[42px] transition-colors focus:outline-none ${
                errors.age
                  ? 'border-danger focus:border-danger focus:ring-1 focus:ring-danger/20'
                  : 'border-line-strong hover:border-ink-muted/60 focus:border-accent-vivid focus:ring-1 focus:ring-accent-vivid/25'
              }`}
            />
            <p className="text-[11px] sm:text-[12px] text-ink-muted leading-tight sm:leading-snug">
              {t.screen0.ageHelper(ENGINE_CONFIG.minAge, ENGINE_CONFIG.maxAge)}
            </p>
            {errors.age ? (
              <p role="alert" className="text-[12px] text-danger font-medium">
                {errors.age}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
          <div className="space-y-0.5 sm:space-y-1">
            <label htmlFor="profile-employment" className="block text-[12.5px] sm:text-[13px] font-medium text-ink">
              {t.screen0.employmentLabel}
              <span className="text-danger ml-0.5">*</span>
            </label>
            <select
              id="profile-employment"
              value={profile.employmentCategory}
              onChange={(e) =>
                onUpdate({
                  employmentCategory: e.target.value as EmploymentCategory | '',
                  employmentOther: e.target.value === 'Other' ? profile.employmentOther : '',
                })
              }
              className={`w-full rounded-lg border px-3 py-1.5 sm:py-2 text-[14px] text-ink bg-surface min-h-[38px] sm:min-h-[42px] transition-colors focus:outline-none ${
                errors.employment
                  ? 'border-danger focus:border-danger focus:ring-1 focus:ring-danger/20'
                  : 'border-line-strong hover:border-ink-muted/60 focus:border-accent-vivid focus:ring-1 focus:ring-accent-vivid/25'
              }`}
            >
              <option value="">{t.screen0.employmentPlaceholder}</option>
              {EMPLOYMENT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {translateEmployment(opt, language)}
                </option>
              ))}
            </select>
            {errors.employment ? (
              <p role="alert" className="text-[12px] text-danger font-medium">
                {errors.employment}
              </p>
            ) : null}
          </div>

          <CurrencyField
            id="profile-income"
            label={t.screen0.incomeLabel}
            required
            value={profile.monthlyIncome}
            onChange={(monthlyIncome) => onUpdate({ monthlyIncome })}
            error={errors.income}
          />
        </div>

        {profile.employmentCategory === 'Other' ? (
          <TextField
            id="profile-employment-other"
            label={t.screen0.employmentOtherLabel}
            required
            placeholder={t.screen0.employmentOtherPlaceholder}
            value={profile.employmentOther}
            onChange={(employmentOther) => onUpdate({ employmentOther })}
            error={errors.employmentOther}
          />
        ) : null}

        {profile.monthlyIncome === 0 ? (
          <NoticeBanner tone="warning">
            {translatePauseMessage('ZERO_INCOME', ENGINE_CONFIG.zeroIncomePausedMessage, language)}
          </NoticeBanner>
        ) : null}

        <div className="space-y-2 sm:space-y-2.5 pt-3 sm:pt-4 border-t border-line">
          <div className="text-[12.5px] sm:text-[13px] font-medium text-ink">
            {t.screen0.stabilityLabel}
            <span className="text-danger ml-0.5">*</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5 items-stretch">
            {STABILITY_KEYS.map((key) => (
              <OptionCard
                key={key}
                icon={STABILITY_ICONS[key]}
                selected={profile.incomeStability === key}
                onClick={() => onUpdate({ incomeStability: key })}
                title={t.screen0.stabilityOptions[key].title}
                description={t.screen0.stabilityOptions[key].description}
              />
            ))}
          </div>
          {errors.stability ? (
            <p role="alert" className="text-[12px] text-danger font-medium">
              {errors.stability}
            </p>
          ) : null}
        </div>
      </div>

      <ExpandableNote label={t.common.howThisWorks} variant="inline">
        <p>{t.screen0.incomeHelper}</p>
        <p>{t.screen0.stabilityHelper}</p>
      </ExpandableNote>

      <p className="text-[11.5px] sm:text-[12px] text-ink-muted leading-snug">{t.screen0.privacyNote}</p>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2 sm:gap-2.5 pt-0.5 sm:pt-1">
        <button type="button" onClick={onSaveAndExit} className={BTN_SECONDARY}>
          {t.common.saveAndExit}
        </button>
        <button type="button" onClick={validateAndContinue} className={BTN_PRIMARY}>
          {t.common.continue}
        </button>
      </div>
    </div>
  );
}
