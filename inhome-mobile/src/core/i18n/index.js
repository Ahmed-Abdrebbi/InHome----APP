let currentLocale = 'fr';

export function setLanguage(lang) {
  currentLocale = lang === 'ar' ? 'ar' : 'fr';
}

export function getLanguage() {
  return currentLocale;
}

export function useI18n() {
  return {
    locale: currentLocale,
    setLocale: setLanguage,
    t: (key, fallback) => fallback || key,
  };
}

export function t(key, fallback) {
  return fallback || key;
}

export default { setLanguage, getLanguage, useI18n, t };
