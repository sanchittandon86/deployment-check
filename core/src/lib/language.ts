export type Language = 'en' | 'ar'
export type Direction = 'ltr' | 'rtl'

export const LANGUAGE_STORAGE_KEY = 'bm-language'

/**
 * Applies the selected language to the document root and broadcasts to all MFEs.
 *
 * How MFEs receive this without any import from Core:
 *   1. CSS — `dir="rtl"` on <html> makes Tailwind rtl: variants and logical
 *      property utilities (ms-, me-, ps-, pe-, start-, end-, text-start, text-end)
 *      activate automatically in every MFE sharing this DOM.
 *   2. React state — MFEs listen to `app:language-change` on window via the
 *      useDirection hook (a copy-paste file, zero dependency on Core).
 *   3. Persistence — dir/lang attributes are set on <html> by the inline init
 *      script in index.html before React mounts, so no flash on reload.
 */
export function applyLanguage(language: Language): void {
  const dir: Direction = language === 'ar' ? 'rtl' : 'ltr'
  const root = document.documentElement

  root.setAttribute('dir', dir)
  root.setAttribute('lang', language === 'ar' ? 'ar' : 'en')

  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
  } catch {
    // localStorage not available (private browsing, etc.)
  }

  // Broadcast to all MFEs — they listen via window.addEventListener('app:language-change')
  // No import from Core needed; the window is the shared event bus.
  window.dispatchEvent(
    new CustomEvent('app:language-change', {
      detail: { language, dir },
    })
  )
}

export function getStoredLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    return stored === 'ar' ? 'ar' : 'en'
  } catch {
    return 'en'
  }
}
