'use client';

import { useI18n } from '../lib/i18n-context';

export function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();
  return (
    <label className="flex items-center gap-2 text-sm text-slate-600">
      <span>Language</span>
      <select
        value={locale}
        onChange={(event) => setLocale(event.target.value as 'en' | 'hc')}
        className="rounded-md border border-slate-300 px-2 py-1 text-sm"
      >
        <option value="en">English</option>
        <option value="hc">Kreyòl Ayisyen</option>
      </select>
    </label>
  );
}
