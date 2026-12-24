import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { en } from './translations/en';
import { ru } from './translations/ru';
import { ky } from './translations/ky';
import { extraEn, extraRu, extraKy } from './translations/extra';

export type Language = 'en' | 'ru' | 'ky';
export type DisplayLanguageCode = 'EN' | 'RU' | 'KG';

export const LANGUAGE_STORAGE_KEY = 'ai_travel_kyrgyzstan_lang';

export const LANGUAGE_MAP: Record<DisplayLanguageCode, Language> = {
  EN: 'en',
  RU: 'ru',
  KG: 'ky',
};

export const REVERSE_LANGUAGE_MAP: Record<Language, DisplayLanguageCode> = {
  en: 'EN',
  ru: 'RU',
  ky: 'KG',
};

const dictionaries: Record<Language, Record<string, string>> = {
  en: { ...en, ...extraEn },
  ru: { ...ru, ...extraRu },
  ky: { ...ky, ...extraKy },
};

interface I18nContextType {
  language: Language;
  displayCode: DisplayLanguageCode;
  setLanguage: (lang: Language | DisplayLanguageCode) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextType | null>(null);

export const I18nProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'en' || saved === 'ru' || saved === 'ky') {
        return saved;
      }
      if (saved === 'EN') return 'en';
      if (saved === 'RU') return 'ru';
      if (saved === 'KG') return 'ky';
    } catch {
      // Fallback
    }
    // "Use Russian as the default only if no previous language preference exists."
    return 'ru';
  });

  useEffect(() => {
    document.documentElement.lang = language === 'ky' ? 'ky' : language;
  }, [language]);

  const setLanguage = (langInput: Language | DisplayLanguageCode) => {
    let nextLang: Language = 'ru';
    if (langInput === 'EN' || langInput === 'en') nextLang = 'en';
    else if (langInput === 'RU' || langInput === 'ru') nextLang = 'ru';
    else if (langInput === 'KG' || langInput === 'ky') nextLang = 'ky';

    setLanguageState(nextLang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // Storage error safely caught
    }
  };

  const t = (key: string, params?: Record<string, string | number>): string => {
    const dict = dictionaries[language] || dictionaries.en;
    let str = dict[key];

    if (!str) {
      // Fallback to English
      str = dictionaries.en[key];
      if (!str) {
        if (process.env.NODE_ENV !== 'production') {
          console.warn(`[i18n] Missing translation key: "${key}" for language "${language}"`);
        }
        return key;
      }
    }

    if (params) {
      Object.entries(params).forEach(([paramKey, val]) => {
        str = str.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(val));
      });
    }

    return str;
  };

  return (
    <I18nContext.Provider
      value={{
        language,
        displayCode: REVERSE_LANGUAGE_MAP[language],
        setLanguage,
        t,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
};

export function useI18n(): I18nContextType {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
