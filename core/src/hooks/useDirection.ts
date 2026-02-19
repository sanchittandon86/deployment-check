import { useState, useEffect } from 'react'

export type Direction = 'ltr' | 'rtl'
export type Language = 'en' | 'ar'

interface DirectionState {
  dir: Direction
  lang: Language
  isRTL: boolean
}

/**
 * Reads the current text direction from <html dir> and keeps React state in
 * sync with runtime language changes dispatched by Core via the
 * `app:language-change` custom event on window.
 *
 * ─── MFE CONTRACT ────────────────────────────────────────────────────────────
 * This hook can be copy-pasted into any MFE verbatim. It has zero dependency
 * on Core's code — it only uses the DOM (document.documentElement) and the
 * window event bus. The event name `app:language-change` is the shared
 * contract between Core and all remotes.
 *
 * For layout flipping (padding, margin, text-align, flex direction), you do NOT
 * even need this hook — just use Tailwind logical property utilities and rtl: variants:
 *   ms-* / me-*        instead of  ml-* / mr-*
 *   ps-* / pe-*        instead of  pl-* / pr-*
 *   start-* / end-*    instead of  left-* / right-*
 *   text-start / text-end   instead of  text-left / text-right
 *   rtl:rotate-180     to flip directional icons (ArrowRight, ArrowLeft)
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function useDirection(): DirectionState {
  const [state, setState] = useState<DirectionState>(() => {
    const dir = (document.documentElement.getAttribute('dir') ?? 'ltr') as Direction
    const lang = (document.documentElement.getAttribute('lang') ?? 'en') as Language
    return { dir, lang, isRTL: dir === 'rtl' }
  })

  useEffect(() => {
    const handler = (e: Event) => {
      const { dir, language } = (
        e as CustomEvent<{ dir: Direction; language: Language }>
      ).detail
      setState({ dir, lang: language, isRTL: dir === 'rtl' })
    }

    window.addEventListener('app:language-change', handler)
    return () => window.removeEventListener('app:language-change', handler)
  }, [])

  return state
}
