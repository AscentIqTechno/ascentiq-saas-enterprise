import { useState, useEffect } from 'react';
import hrmsI18n from '../i18n';
import i18n from 'i18next';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'zh', label: '中文' },
  { code: 'ja', label: '日本語' },
  { code: 'hi', label: 'हिंदी' },
];

export default function HRMSSwitcher() {
  const [locale, setLocale] = useState(() => hrmsI18n.language || localStorage.getItem('locale') || 'en');

  useEffect(() => {
    const handler = (lng) => setLocale(lng);
    hrmsI18n.on('languageChanged', handler);
    return () => hrmsI18n.off('languageChanged', handler);
  }, []);

  const change = (code) => {
    hrmsI18n.changeLanguage(code);
    i18n.changeLanguage(code);
    localStorage.setItem('locale', code);
    setLocale(code);
  };

  return (
    <select
      value={locale}
      onChange={(e) => change(e.target.value)}
      className="bg-background border border-theme-border text-theme-text rounded-md px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500/40 cursor-pointer"
    >
      {LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.label}
        </option>
      ))}
    </select>
  );
}
