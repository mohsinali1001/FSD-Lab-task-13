import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import i18n, { SUPPORTED_LANGUAGES } from '@/i18n'

const DEFAULT_PROFILE = {
  name: 'Zainab Tariq',
  email: 'admin@shopsphere.demo',
  role: 'Operations Director',
}

export const useSettingsStore = create(
  persist(
    (set) => ({
      language: 'en',
      theme: 'light',
      currency: 'USD',
      sidebarCollapsed: false,
      profile: DEFAULT_PROFILE,

      setLanguage: (language) => {
        if (!SUPPORTED_LANGUAGES[language]) return
        i18n.changeLanguage(language)
        set({ language })
      },

      setTheme: (theme) => set({ theme }),

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : 'dark',
        })),

      setCurrency: (currency) => set({ currency }),

      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      updateProfile: (profileUpdates) =>
        set((state) => ({
          profile: { ...state.profile, ...profileUpdates },
        })),
    }),
    {
      name: 'shopsphere-settings',
      partialize: (state) => ({
        language: state.language,
        theme: state.theme,
        currency: state.currency,
        sidebarCollapsed: state.sidebarCollapsed,
        profile: state.profile,
      }),
    }
  )
)
