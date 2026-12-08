import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from './locales/en.json';
import ky from './locales/ky.json';
import ru from './locales/ru.json';
import tr from './locales/tr.json';

/** To add a language: add src/locales/<code>.json, list it here, and add the code to LocalizedText in data/places.ts. */
export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'ky', label: 'Кыргызча' },
  { code: 'ru', label: 'Русский' },
  { code: 'tr', label: 'Türkçe' },
] as const;

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ky: { translation: ky },
      ru: { translation: ru },
      tr: { translation: tr },
    },
    fallbackLng: 'en',
    supportedLngs: LANGUAGES.map((l) => l.code),
    load: 'languageOnly',
    interpolation: { escapeValue: false },
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lang',
      caches: ['localStorage'],
    },
  });

const setLang = (l: string) => (document.documentElement.lang = l);
setLang(i18n.resolvedLanguage ?? 'en');
i18n.on('languageChanged', setLang);

export default i18n;
