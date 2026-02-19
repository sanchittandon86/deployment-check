import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import ar from './locales/ar.json'

// Read lang already set on <html> by the inline init script in index.html
const initialLang = document.documentElement.getAttribute('lang') ?? 'en'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: initialLang,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

// Listen for Core's language change event.
// This is the same pattern used by all remote MFEs — zero coupling to Core code.
window.addEventListener('app:language-change', (e) => {
  const { language } = (e as CustomEvent<{ language: string }>).detail
  i18n.changeLanguage(language)
})

export default i18n
