import { create } from 'zustand'
import { applyLanguage, getStoredLanguage, type Language, type Direction } from '@/lib/language'

interface User {
  name: string
  email: string
}

interface AuthState {
  user: User | null
  login: (user: User) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: { name: 'Avinash', email: 'avinash@bankmuscat.com' }, // Default mock user
  login: (user) => set({ user }),
  logout: () => set({ user: null }),
}))

interface ThemeState {
  color: string
  setColor: (color: string) => void
}

export const useThemeStore = create<ThemeState>((set) => ({
  color: 'black', // Default theme
  setColor: (color) => set({ color }),
}))

export {
  useNotificationStore,
  useUnreadNotificationCount,
  type NotificationItem,
  type MfeNotificationDetail,
} from './notificationStore'

interface LanguageState {
  language: Language
  dir: Direction
  isRTL: boolean
  setLanguage: (language: Language) => void
}

export const useLanguageStore = create<LanguageState>((set) => ({
  language: getStoredLanguage(),
  dir: getStoredLanguage() === 'ar' ? 'rtl' : 'ltr',
  isRTL: getStoredLanguage() === 'ar',
  setLanguage: (language) => {
    applyLanguage(language)
    set({
      language,
      dir: language === 'ar' ? 'rtl' : 'ltr',
      isRTL: language === 'ar',
    })
  },
}))
