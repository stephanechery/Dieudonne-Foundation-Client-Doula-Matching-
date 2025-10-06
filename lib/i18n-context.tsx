'use client';

import translations from '../locales/en-hc.json';
import { createContext, ReactNode, useContext, useMemo, useState } from 'react';

type LocaleKey = keyof typeof translations;

interface I18nContextValue {
  locale: 'en' | 'hc';
  t: (key: LocaleKey) => { en: string; hc: string };
  setLocale: (locale: 'en' | 'hc') => void;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<'en' | 'hc'>('en');

  const value = useMemo(
    () => ({
      locale,
      t: (key: LocaleKey) => translations[key],
      setLocale
    }),
    [locale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
