import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import zh from './locales/zh.json';
import ja from './locales/ja.json';
import hi from './locales/hi.json';

const hrmsI18n = i18n.createInstance();

hrmsI18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    zh: { translation: zh },
    ja: { translation: ja },
    hi: { translation: hi },
  },
  lng: localStorage.getItem('locale') || 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default hrmsI18n;


// Register HRMS resources with the global i18n instance too (for useTranslation in HRMS components)
import globalI18n from 'i18next';
try {
  const merge = (lng, res) => globalI18n.addResourceBundle(lng, 'translation', res, true, true);
  merge('en', en); merge('zh', zh); merge('ja', ja); merge('hi', hi);
} catch (e) { /* noop */ }
