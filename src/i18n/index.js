import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import arTranslation from '@/locales/ar/translation.json'
import enTranslation from '@/locales/en/translation.json'
import urTranslation from '@/locales/ur/translation.json'

export const SUPPORTED_LANGUAGES = {
  en: { code: 'en', dir: 'ltr', locale: 'en-US', nativeName: 'English' },
  ur: { code: 'ur', dir: 'rtl', locale: 'ur-PK', nativeName: 'اردو' },
  ar: { code: 'ar', dir: 'rtl', locale: 'ar-SA', nativeName: 'العربية' },
}

function getInitialLanguage() {
  try {
    const raw = localStorage.getItem('shopsphere-settings')
    if (raw) {
      const parsed = JSON.parse(raw)
      const lang = parsed?.state?.language
      if (lang && SUPPORTED_LANGUAGES[lang]) {
        return lang
      }
    }
  } catch {
    // Ignore storage parse errors and fall back to English
  }
  return 'en'
}

const initialLang = getInitialLanguage()

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: enTranslation },
    ur: { translation: urTranslation },
    ar: { translation: arTranslation },
  },
  lng: initialLang,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
})

export function isRtlLanguage(lang) {
  return SUPPORTED_LANGUAGES[lang]?.dir === 'rtl'
}

export default i18n
