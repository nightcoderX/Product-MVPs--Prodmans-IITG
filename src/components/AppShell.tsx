import type { ReactNode } from 'react';
import { MessageSquare } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useLanguage } from '../i18n';
import type { ScreenId } from '../engine/types';

const ONBOARDING_SCREENS: ScreenId[] = [
  'screen_0',
  'screen_1',
  'screen_2',
  'screen_3',
  'screen_4',
];

export function AppShell(props: {
  currentScreen: ScreenId;
  hasActiveBaseline: boolean;
  pendingAlertCount: number;
  onNavigate: (screen: ScreenId) => void;
  onSaveAndExit?: () => void;
  onOpenGemini?: () => void;
  onResetApp?: () => void;
  children: ReactNode;
}) {
  const {
    currentScreen,
    hasActiveBaseline,
    pendingAlertCount,
    onNavigate,
    onSaveAndExit,
    onOpenGemini,
    onResetApp,
    children,
  } = props;

  const { language, setLanguage, t } = useLanguage();

  const isOnboarding = ONBOARDING_SCREENS.includes(currentScreen);
  const onboardingIdx = ONBOARDING_SCREENS.indexOf(currentScreen);
  const progressPct =
    onboardingIdx >= 0 ? ((onboardingIdx + 1) / ONBOARDING_SCREENS.length) * 100 : 100;

  const navItems: {
    id: ScreenId;
    label: string;
    active: boolean;
    danger?: boolean;
  }[] = isOnboarding
    ? [
        { id: 'screen_0', label: t.nav.profile, active: currentScreen === 'screen_0' },
        { id: 'screen_1', label: t.nav.goal, active: currentScreen === 'screen_1' },
        { id: 'screen_2', label: t.nav.finances, active: currentScreen === 'screen_2' },
        { id: 'screen_3', label: t.nav.risk, active: currentScreen === 'screen_3' },
        { id: 'screen_4', label: t.nav.review, active: currentScreen === 'screen_4' },
      ]
    : [
        { id: 'screen_5', label: t.nav.feasibility, active: currentScreen === 'screen_5' },
        { id: 'screen_6', label: t.nav.strategies, active: currentScreen === 'screen_6' },
        ...(hasActiveBaseline
          ? [{ id: 'screen_8' as ScreenId, label: t.nav.dashboard, active: currentScreen === 'screen_8' }]
          : []),
        ...(pendingAlertCount > 0
          ? [
              {
                id: 'screen_9' as ScreenId,
                label: t.nav.alerts(pendingAlertCount),
                active: currentScreen === 'screen_9' || currentScreen === 'screen_10',
                danger: true,
              },
            ]
          : []),
        { id: 'screen_4', label: t.nav.inputs, active: false },
      ];

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      {/* Compact sticky white top bar */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-line">
        <div className="max-w-[1160px] mx-auto px-3.5 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-2.5 sm:gap-6">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate(hasActiveBaseline ? 'screen_8' : 'screen_0')}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-md"
            aria-label={t.nav.homeAria}
          >
            <BrandMark />
          </button>

          {/* Zone 2: Clean underline navigation tabs (desktop) */}
          <nav
            className="hidden md:flex items-center gap-6 h-full text-[13px]"
            aria-label={t.nav.primaryAria}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative h-full inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  item.active
                    ? item.danger
                      ? 'text-danger font-semibold'
                      : 'text-ink font-semibold'
                    : item.danger
                      ? 'text-danger font-medium hover:opacity-80'
                      : 'text-ink-muted font-medium hover:text-ink'
                }`}
              >
                {item.label}
                {item.active ? (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full ${
                      item.danger ? 'bg-danger' : 'bg-ink'
                    }`}
                  />
                ) : null}
              </button>
            ))}
          </nav>

          {/* Zone 3: Language toggle + Single header action */}
          <div className="shrink-0 flex items-center gap-2 sm:gap-2.5">
            <div
              className="inline-flex p-0.5 rounded-lg bg-surface-subtle border border-line shrink-0"
              role="group"
              aria-label={t.lang.ariaLabel}
            >
              <button
                type="button"
                aria-pressed={language === 'en'}
                onClick={() => setLanguage('en')}
                className={`px-2 sm:px-2.5 py-1 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[30px] ${
                  language === 'en'
                    ? 'bg-surface text-ink font-semibold shadow-[0_1px_2px_rgba(18,22,25,0.06)]'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <span className="sm:hidden">EN</span>
                <span className="hidden sm:inline">{t.lang.english}</span>
              </button>
              <button
                type="button"
                aria-pressed={language === 'hinglish'}
                onClick={() => setLanguage('hinglish')}
                className={`px-2 sm:px-2.5 py-1 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[30px] ${
                  language === 'hinglish'
                    ? 'bg-surface text-ink font-semibold shadow-[0_1px_2px_rgba(18,22,25,0.06)]'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {t.lang.hinglish}
              </button>
            </div>

            {isOnboarding && onSaveAndExit ? (
              <button
                type="button"
                onClick={onSaveAndExit}
                className="px-3 sm:px-3.5 py-1.5 text-[12px] font-medium rounded-lg border border-line-strong text-ink bg-surface hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px]"
              >
                {t.common.saveAndExit}
              </button>
            ) : onOpenGemini ? (
              <button
                type="button"
                onClick={onOpenGemini}
                className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 text-[12px] font-semibold rounded-lg text-white bg-accent hover:bg-accent-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px]"
              >
                <MessageSquare className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                {t.common.askGemini}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('screen_0')}
                className="px-3 sm:px-3.5 py-1.5 text-[12px] font-medium rounded-lg border border-line-strong text-ink bg-surface hover:bg-surface-subtle transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px]"
              >
                {t.nav.editProfile}
              </button>
            )}
          </div>
        </div>

        {/* Hairline onboarding progress indicator on Screens 0–4 */}
        {isOnboarding ? (
          <div
            className="w-full h-[2px] bg-line"
            role="progressbar"
            aria-label={t.nav.progressAria}
            aria-valuenow={Math.round(progressPct)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-accent-vivid transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        ) : null}
      </header>

      {/* Mobile scrollable underline tab strip (non-sticky to respect mobile chrome budget) */}
      <nav
        className="md:hidden border-b border-line bg-surface overflow-x-auto no-scrollbar"
        aria-label={t.nav.primaryAria}
      >
        <div className="flex items-center gap-4 px-3.5 h-9 min-w-max text-[12.5px]">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative h-full inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                item.active
                  ? item.danger
                    ? 'text-danger font-semibold'
                    : 'text-ink font-semibold'
                  : item.danger
                    ? 'text-danger font-medium'
                    : 'text-ink-muted font-medium'
              }`}
            >
              {item.label}
              {item.active ? (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full ${
                    item.danger ? 'bg-danger' : 'bg-ink'
                  }`}
                />
              ) : null}
            </button>
          ))}
        </div>
      </nav>

      <main className="flex-1 w-full max-w-[1160px] mx-auto px-3.5 sm:px-6 py-3 sm:py-7">
        {children}
      </main>

      <footer className="border-t border-line bg-surface mt-auto">
        <div className="max-w-[1160px] mx-auto px-3.5 sm:px-6 py-2.5 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 sm:gap-2.5 text-[11.5px] sm:text-[12px] text-ink-muted">
          <p className="leading-snug sm:leading-relaxed max-w-[78ch]">{t.nav.footerDisclaimer}</p>
          {onResetApp ? (
            <button
              type="button"
              onClick={onResetApp}
              className="text-ink-secondary hover:text-ink underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.resetSavedData}
            </button>
          ) : null}
        </div>
      </footer>
    </div>
  );
}
