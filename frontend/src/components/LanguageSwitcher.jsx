import { useLanguage } from '../context/LanguageContext.jsx';

export default function LanguageSwitcher() {
  const { locale, setLocale, languages } = useLanguage();
  return (
    <select
      value={locale}
      onChange={(e) => setLocale(e.target.value)}
      className="bg-background border border-theme-border text-theme-text rounded px-2 py-1 text-sm cursor-pointer"
    >
      {languages.map((l) => (
        <option key={l.code} value={l.code}>
          {l.label}
        </option>
      ))}
    </select>
  );
}
