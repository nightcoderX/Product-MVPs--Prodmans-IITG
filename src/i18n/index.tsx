import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { TRANSLATIONS, type Language, type Translations } from './translations';

const LANGUAGE_STORAGE_KEY = 'goalengine_language_v1';

function loadInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'hinglish' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'en';
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  isHinglish: boolean;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => loadInitialLanguage());

  useEffect(() => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
      document.documentElement.lang = language === 'hinglish' ? 'hi-Latn' : 'en';
    } catch {
      // Ignore storage write errors
    }
  }, [language]);

  const setLanguage = (next: Language) => {
    setLanguageState(next);
  };

  const value: LanguageContextValue = {
    language,
    setLanguage,
    isHinglish: language === 'hinglish',
    t: TRANSLATIONS[language],
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
