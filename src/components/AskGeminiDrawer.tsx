import { useState } from 'react';
import { ChevronRight, RotateCcw, Send, X } from 'lucide-react';
import { formatFundedRatio, formatINR } from '../engine/format';
import { useLanguage } from '../i18n';
import {
  translateFeasibilityStatus,
  translateGeminiErrorMessage,
  translateScenarioLabel,
  translateScenarioSource,
} from '../i18n/translations';
import { askGeminiAssistant } from '../services/geminiService';
import type {
  BaselinePlanVersion,
  CanonicalInputs,
  FeasibilityResult,
  GeminiAssistResponse,
  GeminiScenarioRequest,
  PendingRevision,
  ReassessmentEvent,
  ScenarioResult,
  ScreenId,
} from '../engine/types';

export function AskGeminiDrawer(props: {
  open: boolean;
  onClose: () => void;
  screen: ScreenId;
  inputs: CanonicalInputs;
  engineResult: FeasibilityResult;
  activeBaseline: BaselinePlanVersion | null;
  activeScenario: ScenarioResult | null;
  pendingEvent: ReassessmentEvent | null;
  pendingRevision: PendingRevision | null;
  onRunScenarioRequest: (req: GeminiScenarioRequest) => ScenarioResult | string | null;
}) {
  const {
    open,
    onClose,
    screen,
    inputs,
    engineResult,
    activeBaseline,
    activeScenario,
    pendingEvent,
    pendingRevision,
    onRunScenarioRequest,
  } = props;

  const { language, t } = useLanguage();

  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const [response, setResponse] = useState<GeminiAssistResponse | null>(null);
  const [scenarioPreview, setScenarioPreview] = useState<ScenarioResult | null>(null);
  const [scenarioError, setScenarioError] = useState<string | null>(null);

  if (!open) return null;

  const promptsByScreen =
    screen === 'screen_5'
      ? t.gemini.suggestedPrompts.screen_5
      : screen === 'screen_6'
        ? t.gemini.suggestedPrompts.screen_6
        : screen === 'screen_8'
          ? t.gemini.suggestedPrompts.screen_8
          : screen === 'screen_9'
            ? t.gemini.suggestedPrompts.screen_9
            : screen === 'screen_10'
              ? t.gemini.suggestedPrompts.screen_10
              : t.gemini.suggestedPrompts.default;

  const suggested =
    response?.suggestedFollowUps && response.suggestedFollowUps.length > 0
      ? response.suggestedFollowUps
      : promptsByScreen;

  const submitQuestion = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    setScenarioPreview(null);
    setScenarioError(null);
    setLastQuestion(trimmed);

    try {
      const res = await askGeminiAssistant({
        screen,
        question: trimmed,
        language,
        inputs,
        engineResult,
        activeBaseline,
        activeScenario,
        pendingEvent,
        pendingRevision,
      });
      setResponse(res);

      // If Gemini returned a validated structured scenario request, execute it through the deterministic engine
      if (res.scenarioRequest && res.scenarioRequest.type !== 'none') {
        const outcome = onRunScenarioRequest(res.scenarioRequest);
        if (typeof outcome === 'string') {
          setScenarioError(outcome);
        } else if (outcome) {
          setScenarioPreview(outcome);
        }
      }
      setQuestion('');
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? translateGeminiErrorMessage(err.message, language)
          : t.gemini.fallbackError,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/20 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={t.gemini.ariaLabel}
    >
      <div className="flex-1" onClick={onClose} aria-hidden="true" />
      <div className="w-full max-w-[440px] h-full bg-surface border-l border-line flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-line flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
              {t.gemini.title}
            </h2>
            <p className="text-[12px] text-ink-muted truncate">{t.gemini.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.gemini.closeAria}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-line text-ink-secondary hover:bg-surface-subtle hover:text-ink transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Privacy note */}
          <p className="text-[12px] text-ink-muted leading-relaxed">{t.gemini.privacyNote}</p>

          {/* Suggested questions as compact hairline rows */}
          <div className="space-y-1.5">
            <h3 className="text-[12px] font-semibold text-ink-secondary">
              {t.gemini.suggestedQuestions}
            </h3>
            <div className="border border-line rounded-xl overflow-hidden divide-y divide-line">
              {suggested.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading}
                  onClick={() => submitQuestion(prompt)}
                  className="w-full text-left text-[13px] px-3.5 py-2.5 bg-surface hover:bg-surface-subtle text-ink transition-colors cursor-pointer disabled:opacity-50 min-h-[42px] flex items-center justify-between gap-2"
                >
                  <span className="leading-snug">{prompt}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-ink-muted shrink-0" strokeWidth={1.8} />
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-5 border border-line rounded-xl bg-surface-subtle px-4 space-y-1">
              <div className="text-[13px] font-semibold text-ink">{t.gemini.loadingTitle}</div>
              <div className="text-[12px] text-ink-muted">{t.gemini.loadingSubtitle}</div>
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="p-4 border border-danger-line bg-danger-soft rounded-xl space-y-2.5"
            >
              <p className="text-[13px] text-danger font-medium leading-snug">{error}</p>
              {lastQuestion ? (
                <button
                  type="button"
                  onClick={() => submitQuestion(lastQuestion)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink border border-line-strong bg-surface px-3 py-1.5 rounded-lg hover:bg-surface-subtle cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
                  {t.common.retry}
                </button>
              ) : null}
            </div>
          ) : null}

          {response && !loading ? (
            <div className="space-y-3">
              {lastQuestion ? (
                <div className="text-[12px] text-ink-muted">
                  {t.gemini.questionPrefix}:{' '}
                  <span className="text-ink font-medium">{lastQuestion}</span>
                </div>
              ) : null}

              <div className="p-4 border border-line rounded-xl bg-surface space-y-3">
                <p className="text-[13px] text-ink leading-[1.55] whitespace-pre-line">
                  {response.explanation}
                </p>

                {response.assumptionsUsed.length > 0 ? (
                  <div className="pt-3 border-t border-line space-y-1">
                    <div className="text-[12px] font-semibold text-ink-secondary">
                      {t.gemini.assumptionsUsed}
                    </div>
                    <ul className="space-y-1 text-[12px] text-ink-secondary list-disc pl-4">
                      {response.assumptionsUsed.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {response.limitations.length > 0 ? (
                  <div className="pt-3 border-t border-line space-y-1">
                    <div className="text-[12px] font-semibold text-ink-secondary">
                      {t.gemini.limitations}
                    </div>
                    <ul className="space-y-1 text-[12px] text-ink-muted list-disc pl-4">
                      {response.limitations.map((l, i) => (
                        <li key={i}>{l}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>

              {/* Engine-computed hypothetical scenario card */}
              {scenarioPreview ? (
                <div className="p-4 border border-line rounded-xl bg-surface-subtle/60 space-y-2">
                  <div className="text-[11px] font-semibold text-equity">
                    {t.gemini.hypotheticalTag}
                  </div>
                  <div className="text-[14px] font-semibold text-ink">
                    {translateScenarioLabel(
                      scenarioPreview.scenarioDefinition?.id,
                      scenarioPreview.label,
                      language,
                    )}
                  </div>
                  <div className="text-[12px] text-ink-muted">
                    {translateScenarioSource(scenarioPreview.sourceLabel, language)}
                  </div>
                  <div className="pt-1.5 divide-y divide-line text-[12px] tabular-nums">
                    <div className="flex justify-between py-1.5">
                      <span className="text-ink-secondary">{t.gemini.projectedCorpus}</span>
                      <span className="text-ink font-semibold">
                        {formatINR(scenarioPreview.scenarioCorpusEnd)}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-ink-secondary">{t.gemini.goalTarget}</span>
                      <span className="text-ink font-medium">
                        {formatINR(scenarioPreview.scenarioTarget)}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-ink-secondary">{t.gemini.fundedRatio}</span>
                      <span className="text-ink font-medium">
                        {formatFundedRatio(scenarioPreview.fundedRatioPct)}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-ink-secondary">{t.gemini.feasibility}</span>
                      <span className="text-ink font-medium">
                        {translateFeasibilityStatus(scenarioPreview.scenarioFeasibility, language)}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-ink-muted pt-1">{t.gemini.engineComputedNote}</p>
                </div>
              ) : null}

              {scenarioError ? (
                <div className="p-3 border border-warning-line bg-warning-soft rounded-xl text-[12px] text-warning">
                  {scenarioError}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Input bar */}
        <form
          className="p-3.5 border-t border-line bg-surface flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submitQuestion(question);
          }}
        >
          <label htmlFor="gemini-question-input" className="sr-only">
            {t.gemini.inputAria}
          </label>
          <input
            id="gemini-question-input"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.gemini.inputPlaceholder}
            className="flex-1 rounded-lg border border-line-strong px-3 py-2 text-[13px] text-ink bg-surface min-h-[42px] focus:outline-none focus:border-accent-vivid focus:ring-1 focus:ring-accent-vivid/25"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            aria-label={t.gemini.sendAria}
            className="px-3.5 py-2 min-h-[42px] rounded-lg bg-accent text-white hover:bg-accent-hover disabled:opacity-50 inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <Send className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </form>
      </div>
    </div>
  );
}
