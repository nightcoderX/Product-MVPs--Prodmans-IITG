import { AlertTriangle, MessageSquare } from 'lucide-react';
import { SectionRow } from '../components/FormFields';
import { BTN_PRIMARY, BTN_SECONDARY, PageHeader } from '../components/ui';
import { formatINR } from '../engine/format';
import type { ReassessmentEvent } from '../engine/types';
import { useLanguage } from '../i18n';
import { translateEventCopy, translateFeasibilityStatus } from '../i18n/translations';

export function Screen9Alert(props: {
  event: ReassessmentEvent | null;
  onReviewImpact: () => void;
  onDismiss: () => void;
  onOpenGemini: () => void;
}) {
  const { event, onReviewImpact, onDismiss, onOpenGemini } = props;
  const { language, t } = useLanguage();

  if (!event) {
    return (
      <div className="max-w-[760px] mx-auto space-y-6">
        <PageHeader
          title={t.screen9.noAlertsTitle}
          subtitle={t.screen9.noAlertsBody}
          compact
        />
        <button type="button" onClick={onDismiss} className={BTN_SECONDARY}>
          {t.screen9.backToDashboard}
        </button>
      </div>
    );
  }

  const eventCopy = translateEventCopy(event, language);

  return (
    <div className="max-w-[820px] mx-auto space-y-3.5 sm:space-y-6">
      <div className="space-y-1 sm:space-y-2 pb-2.5 sm:pb-3 border-b border-line">
        <div className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-semibold text-danger">
          <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.75} />
          {event.source === 'simulated'
            ? t.screen9.sourceSimulated
            : t.screen9.sourceManual}
        </div>
        <h1 className="text-[19px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.2] text-ink text-balance">
          {eventCopy.title}
        </h1>
        <p className="text-[12.5px] sm:text-[14px] text-ink-secondary leading-[1.45] sm:leading-[1.5] max-w-[65ch]">
          {eventCopy.description}
        </p>
      </div>

      <section className="bg-surface border border-danger-line rounded-xl overflow-hidden">
        <div className="px-3.5 py-3 sm:px-5 sm:py-4 bg-danger-soft border-b border-danger-line space-y-0.5 sm:space-y-1">
          <h2 className="text-[12.5px] sm:text-[13px] font-semibold text-danger">{t.screen9.whyMattersTitle}</h2>
          <p className="text-[12.5px] sm:text-[13px] text-ink leading-[1.45] sm:leading-[1.5]">{eventCopy.whyItMatters}</p>
        </div>

        <div className="px-3.5 sm:px-5 py-0.5 sm:py-1">
          <SectionRow
            label={t.screen9.feasibilityStatus}
            value={`${translateFeasibilityStatus(event.baselineFeasibility, language)} → ${translateFeasibilityStatus(event.updatedFeasibility, language)}`}
            highlight="danger"
          />
          <SectionRow
            label={t.screen9.targetLabel}
            value={`${formatINR(event.baselineTarget)} → ${formatINR(event.updatedTarget)}`}
          />
          <SectionRow
            label={t.screen9.projectedGoalValue}
            value={`${formatINR(event.baselineCorpus)} → ${formatINR(event.updatedCorpus)}`}
            highlight={event.updatedCorpus < event.baselineCorpus ? 'danger' : 'default'}
          />
          <SectionRow
            label={t.screen9.projectedShortfall}
            value={`${formatINR(event.baselineShortfall)} → ${formatINR(event.updatedShortfall)}`}
            highlight={event.updatedShortfall > event.baselineShortfall ? 'danger' : 'default'}
          />
          {event.shortfallIncrease > 0 ? (
            <SectionRow
              label={t.screen9.materialityThreshold}
              sublabel={t.screen9.materialityThresholdSub}
              value={formatINR(event.materialityThresholdAmount)}
            />
          ) : null}
        </div>

        <div className="px-5 py-3 bg-surface-subtle border-t border-line text-[12px] text-ink-muted leading-[1.45]">
          {t.screen9.notModifiedNote}
        </div>
      </section>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2 sm:gap-2.5 pt-0.5 sm:pt-1">
        <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-2.5">
          <button type="button" onClick={onDismiss} className={BTN_SECONDARY}>
            {t.common.dismiss}
          </button>
          <button type="button" onClick={onOpenGemini} className={BTN_SECONDARY}>
            <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
            {t.common.askGemini}
          </button>
        </div>
        <button type="button" onClick={onReviewImpact} className={BTN_PRIMARY}>
          {t.screen9.reviewImpact}
        </button>
      </div>
    </div>
  );
}
