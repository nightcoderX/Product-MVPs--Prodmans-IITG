import { useState, type ReactNode } from 'react';
import { Car, GraduationCap, Laptop, Plane, ShoppingBag, Target } from 'lucide-react';
import { CurrencyField, OptionCard, TextField } from '../components/FormFields';
import { BTN_PRIMARY, BTN_SECONDARY, PageHeader } from '../components/ui';
import { ENGINE_CONFIG, type AllowedDuration } from '../engine/config';
import { useLanguage } from '../i18n';
import type { GoalCategory, GoalDetails } from '../engine/types';

const GOAL_CATEGORY_IDS: GoalCategory[] = [
  'Vehicle',
  'Travel',
  'Education',
  'Technology',
  'Lifestyle',
  'Custom',
];

const CATEGORY_ICONS: Record<GoalCategory, ReactNode> = {
  Vehicle: <Car className="w-4 h-4" strokeWidth={1.75} />,
  Travel: <Plane className="w-4 h-4" strokeWidth={1.75} />,
  Education: <GraduationCap className="w-4 h-4" strokeWidth={1.75} />,
  Technology: <Laptop className="w-4 h-4" strokeWidth={1.75} />,
  Lifestyle: <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />,
  Custom: <Target className="w-4 h-4" strokeWidth={1.75} />,
};

export function Screen1Goal(props: {
  goal: GoalDetails;
  onUpdate: (patch: Partial<GoalDetails>) => void;
  onBack: () => void;
  onContinue: () => void;
  onSaveAndExit: () => void;
}) {
  const { goal, onUpdate, onBack, onContinue, onSaveAndExit } = props;
  const { t } = useLanguage();
  const [errorKeys, setErrorKeys] = useState<Record<string, boolean>>({});

  const errors: Record<string, string | undefined> = {
    category: errorKeys.category ? t.screen1.errCategory : undefined,
    customCategory: errorKeys.customCategory ? t.screen1.errCustomCategory : undefined,
    name: errorKeys.name ? t.screen1.errName : undefined,
    currentCost: errorKeys.currentCost ? t.screen1.errCurrentCost : undefined,
    duration: errorKeys.duration ? t.screen1.errDuration : undefined,
  };

  const validateAndContinue = () => {
    const next: Record<string, boolean> = {};
    if (!goal.category) next.category = true;
    if (goal.category === 'Custom' && !goal.customCategory.trim()) {
      next.customCategory = true;
    }
    if (!goal.name.trim()) next.name = true;
    if (goal.currentCost === null || goal.currentCost <= 0) {
      next.currentCost = true;
    }
    if (
      goal.durationMonths === null ||
      !ENGINE_CONFIG.allowedDurations.includes(goal.durationMonths)
    ) {
      next.duration = true;
    }

    setErrorKeys(next);
    if (Object.keys(next).length === 0) onContinue();
  };

  return (
    <div className="max-w-[780px] mx-auto space-y-3.5 sm:space-y-5">
      <PageHeader title={t.screen1.title} subtitle={t.screen1.subtitle} />

      <div className="bg-surface border border-line rounded-xl p-3.5 sm:p-6 space-y-3.5 sm:space-y-5">
        <div className="space-y-2 sm:space-y-2.5">
          <div className="text-[12.5px] sm:text-[13px] font-medium text-ink">
            {t.screen1.categoryLabel}
            <span className="text-danger ml-0.5">*</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5 items-stretch">
            {GOAL_CATEGORY_IDS.map((id) => (
              <OptionCard
                key={id}
                icon={CATEGORY_ICONS[id]}
                selected={goal.category === id}
                onClick={() => onUpdate({ category: id })}
                title={t.screen1.categories[id].title}
                description={t.screen1.categories[id].helper}
              />
            ))}
          </div>
          {errors.category ? (
            <p role="alert" className="text-[12px] text-danger font-medium">
              {errors.category}
            </p>
          ) : null}
        </div>

        {goal.category === 'Custom' ? (
          <TextField
            id="goal-custom-category"
            label={t.screen1.customCategoryLabel}
            required
            placeholder={t.screen1.customCategoryPlaceholder}
            value={goal.customCategory}
            onChange={(customCategory) => onUpdate({ customCategory })}
            error={errors.customCategory}
          />
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5 pt-3 sm:pt-4 border-t border-line">
          <TextField
            id="goal-name"
            label={t.screen1.goalNameLabel}
            required
            placeholder={t.screen1.goalNamePlaceholder}
            value={goal.name}
            onChange={(name) => onUpdate({ name })}
            error={errors.name}
          />
          <CurrencyField
            id="goal-cost"
            label={t.screen1.currentCostLabel}
            required
            value={goal.currentCost}
            onChange={(currentCost) => onUpdate({ currentCost })}
            helper={t.screen1.currentCostHelper}
            error={errors.currentCost}
          />
        </div>

        <div className="space-y-2 sm:space-y-2.5 pt-3 sm:pt-4 border-t border-line">
          <div className="text-[12.5px] sm:text-[13px] font-medium text-ink">
            {t.screen1.durationLabel}
            <span className="text-danger ml-0.5">*</span>
          </div>
          <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
            {ENGINE_CONFIG.allowedDurations.map((months: AllowedDuration) => (
              <button
                key={months}
                type="button"
                aria-pressed={goal.durationMonths === months}
                onClick={() => onUpdate({ durationMonths: months })}
                className={`px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg border text-[12.5px] sm:text-[13px] tabular-nums font-medium transition-colors cursor-pointer min-h-[38px] sm:min-h-[40px] whitespace-nowrap shrink-0 ${
                  goal.durationMonths === months
                    ? 'border-accent bg-accent-soft text-accent font-semibold'
                    : 'border-line-strong bg-surface text-ink hover:bg-surface-subtle'
                }`}
              >
                {months} {t.common.months}
              </button>
            ))}
          </div>
          {errors.duration ? (
            <p role="alert" className="text-[12px] text-danger font-medium">
              {errors.duration}
            </p>
          ) : null}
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
        <button type="button" onClick={validateAndContinue} className={BTN_PRIMARY}>
          {t.common.continue}
        </button>
      </div>
    </div>
  );
}
