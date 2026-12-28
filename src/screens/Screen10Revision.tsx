import { useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquare, SlidersHorizontal } from 'lucide-react';
import { BTN_PRIMARY, BTN_SECONDARY, PageHeader } from '../components/ui';
import {
  formatFundedRatio,
  formatINR,
  formatMixSummary,
} from '../engine/format';
import type { PendingRevision, StrategyResult } from '../engine/types';
import { useLanguage } from '../i18n';
import {
  translateEventCopy,
  translateRevisionRationale,
  translateStrategyDescription,
} from '../i18n/translations';

export function Screen10Revision(props: {
  revision: PendingRevision | null;
  onAcceptRevision: (option: StrategyResult | null) => void;
  onKeepExisting: () => void;
  onOpenGemini: () => void;
  onBack: () => void;
}) {
  const { revision, onAcceptRevision, onKeepExisting, onOpenGemini, onBack } = props;
  const { language, t } = useLanguage();
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [selectedAlt, setSelectedAlt] = useState<StrategyResult | null>(null);

  if (!revision) {
    return (
      <div className="max-w-[760px] mx-auto space-y-6">
        <PageHeader
          title={t.screen10.noPendingTitle}
          subtitle={t.screen10.noPendingBody}
          compact
        />
        <button type="button" onClick={onBack} className={BTN_SECONDARY}>
          {t.screen10.backToDashboard}
        </button>
      </div>
    );
  }

  const chosen = selectedAlt ?? revision.proposedOption;
  const baseline = revision.originalBaseline;
  const eventCopy = translateEventCopy(revision.event, language);
  const chosenCopy = chosen
    ? translateStrategyDescription(chosen, language)
    : (() => {
        const r = translateRevisionRationale(
          revision.proposedLabel,
          revision.proposedRationale,
          language,
        );
        return { label: r.label, description: r.rationale };
      })();

  return (
    <div className="max-w-[960px] mx-auto space-y-3.5 sm:space-y-6">
      <PageHeader
        title={t.screen10.title}
        subtitle={t.screen10.subtitle}
        compact
      />

      {/* A. What changed? */}
      <section className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line">
          <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">{t.screen10.whatChangedTitle}</h2>
        </div>
        <div className="px-3.5 py-3 sm:px-5 sm:py-4 space-y-1 sm:space-y-1.5">
          <div className="text-[13.5px] sm:text-[14px] text-ink font-semibold">{eventCopy.title}</div>
          <p className="text-[12.5px] sm:text-[13px] text-ink-secondary leading-[1.45] sm:leading-[1.5]">{eventCopy.whyItMatters}</p>
          <div className="text-[11.5px] sm:text-[12px] text-ink-muted pt-0.5">
            {t.screen10.sourceLabel}:{' '}
            {revision.event.source === 'simulated'
              ? t.screen10.sourceSimulated
              : t.screen10.sourceManual}
          </div>
        </div>
      </section>

      {/* B. Original versus revised outcome */}
      <section className="bg-surface border border-line rounded-xl overflow-hidden">
        <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-line">
          <h2 className="text-[13.5px] sm:text-[14px] font-semibold text-ink">{t.screen10.comparisonTitle}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px] border-collapse min-w-[560px]">
            <thead>
              <tr className="border-b border-line bg-surface-subtle text-[12px] text-ink-muted text-left">
                <th className="py-2.5 pl-5 pr-4 font-medium">{t.screen10.colMetric}</th>
                <th className="py-2.5 px-4 font-medium text-right">
                  {t.screen10.colOriginal(baseline.version)}
                </th>
                <th className="py-2.5 px-4 font-medium text-right">{t.screen10.colUnchanged}</th>
                <th className="py-2.5 pl-4 pr-5 font-medium text-right">{t.screen10.colProposed}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              <tr>
                <td className="py-3 pl-5 pr-4 text-ink-secondary">{t.screen10.metricProjected}</td>
                <td className="py-3 px-4 text-right text-ink">
                  {formatINR(baseline.projectedCorpus)}
                </td>
                <td className="py-3 px-4 text-right text-danger font-medium">
                  {formatINR(revision.postEventNoChange.projectedCorpus)}
                </td>
                <td className="py-3 pl-4 pr-5 text-right text-accent font-semibold">
                  {chosen ? formatINR(chosen.projectedCorpus) : '—'}
                </td>
              </tr>
              <tr>
                <td className="py-3 pl-5 pr-4 text-ink-secondary">{t.screen10.metricShortfall}</td>
                <td className="py-3 px-4 text-right text-ink">
                  {formatINR(baseline.fundingShortfall)}
                </td>
                <td className="py-3 px-4 text-right text-danger font-medium">
                  {formatINR(revision.postEventNoChange.fundingShortfall)}
                </td>
                <td className="py-3 pl-4 pr-5 text-right text-ink font-medium">
                  {chosen ? formatINR(chosen.fundingShortfall) : '—'}
                </td>
              </tr>
              <tr>
                <td className="py-3 pl-5 pr-4 text-ink-secondary">
                  {t.screen10.metricContribution}
                </td>
                <td className="py-3 px-4 text-right text-ink">
                  {formatINR(baseline.monthlyContribution)}
                </td>
                <td className="py-3 px-4 text-right text-ink-secondary">
                  {formatINR(baseline.monthlyContribution)}
                </td>
                <td className="py-3 pl-4 pr-5 text-right text-ink font-medium">
                  {chosen ? formatINR(chosen.monthlyContributionUsed) : '—'}
                </td>
              </tr>
              {chosen && chosen.allocation.id !== baseline.allocation.id ? (
                <tr>
                  <td className="py-3 pl-5 pr-4 text-ink-secondary">
                    {t.screen10.metricAllocation}
                  </td>
                  <td className="py-3 px-4 text-right text-ink-secondary">
                    {baseline.allocation.savingsPct}/{baseline.allocation.debtPct}/
                    {baseline.allocation.equityPct}
                  </td>
                  <td className="py-3 px-4 text-right text-ink-secondary">
                    {baseline.allocation.savingsPct}/{baseline.allocation.debtPct}/
                    {baseline.allocation.equityPct}
                  </td>
                  <td className="py-3 pl-4 pr-5 text-right text-ink font-medium">
                    {chosen.allocation.savingsPct}/{chosen.allocation.debtPct}/
                    {chosen.allocation.equityPct}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      {/* C. Proposed adjustment */}
      <section className="bg-surface border border-accent-line rounded-xl overflow-hidden">
        <div className="px-3.5 py-2 sm:px-5 sm:py-3 bg-accent-soft border-b border-accent-line text-[11.5px] sm:text-[12px] font-semibold text-accent">
          {selectedAlt ? t.screen10.selectedAltTag : t.screen10.proposedTag}
        </div>
        <div className="px-3.5 py-3 sm:px-5 sm:py-4 space-y-1.5 sm:space-y-2">
          <h2 className="text-[15.5px] sm:text-[17px] font-semibold tracking-[-0.01em] text-ink">
            {chosenCopy.label}
          </h2>
          <p className="text-[12.5px] sm:text-[13px] text-ink-secondary leading-[1.45] sm:leading-[1.5]">
            {chosenCopy.description}
          </p>
          {chosen ? (
            <div className="text-[11.5px] sm:text-[12px] tabular-nums text-ink-secondary pt-0.5 sm:pt-1">
              {formatMixSummary(chosen.allocation)} ·{' '}
              {t.screen10.fundedRatioInline(formatFundedRatio(chosen.fundedRatioPct))} ·{' '}
              {t.screen10.riskScoreInline(chosen.riskScore.toFixed(1))}
            </div>
          ) : null}
        </div>
      </section>

      {/* Explore alternatives */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setShowAlternatives((p) => !p)}
          className={BTN_SECONDARY}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
          {showAlternatives ? t.screen10.hideAlternatives : t.screen10.exploreAlternatives}
          {showAlternatives ? (
            <ChevronUp className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.75} />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-ink-muted" strokeWidth={1.75} />
          )}
        </button>

        {showAlternatives && revision.alternativeOptions.length > 0 ? (
          <div className="bg-surface border border-line rounded-xl overflow-hidden divide-y divide-line">
            {revision.alternativeOptions.map((opt) => {
              const isSelected = chosen?.label === opt.label;
              const optCopy = translateStrategyDescription(opt, language);
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSelectedAlt(opt)}
                  className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer ${
                    isSelected ? 'bg-accent-soft/70' : 'bg-surface hover:bg-surface-subtle'
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span
                      className={`text-[13px] font-semibold ${
                        isSelected ? 'text-accent' : 'text-ink'
                      }`}
                    >
                      {optCopy.label}
                    </span>
                    <span className="text-[12px] font-medium tabular-nums text-ink">
                      {formatINR(opt.projectedCorpus)} ({formatFundedRatio(opt.fundedRatioPct)})
                    </span>
                  </div>
                  <div className="text-[12px] text-ink-secondary mt-0.5 leading-[1.45]">
                    {optCopy.description}
                  </div>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Explicit approval controls */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2 sm:gap-2.5 pt-0.5 sm:pt-1">
        <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-2.5">
          <button type="button" onClick={onKeepExisting} className={BTN_SECONDARY}>
            {t.screen10.keepExisting}
          </button>
          <button type="button" onClick={onOpenGemini} className={BTN_SECONDARY}>
            <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
            {t.common.askGemini}
          </button>
        </div>
        <button
          type="button"
          disabled={!chosen}
          onClick={() => onAcceptRevision(chosen)}
          className={BTN_PRIMARY}
        >
          {t.screen10.acceptRevised}
        </button>
      </div>
    </div>
  );
}
