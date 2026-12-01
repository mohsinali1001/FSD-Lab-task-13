import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Direction } from 'radix-ui'
import { useEffect } from 'react'
import { I18nextProvider } from 'react-i18next'
import { Toaster } from 'sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import i18n, { SUPPORTED_LANGUAGES, isRtlLanguage } from '@/i18n'
import { useSettingsStore } from '@/store/useSettingsStore'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
})

export function AppProviders({ children }) {
  const language = useSettingsStore((s) => s.language)
  const theme = useSettingsStore((s) => s.theme)

  const dir = isRtlLanguage(language) ? 'rtl' : 'ltr'

  // Synchronize document language, reading direction, and theme class
  useEffect(() => {
    const root = document.documentElement
    const langMeta = SUPPORTED_LANGUAGES[language] || SUPPORTED_LANGUAGES.en
    root.lang = langMeta.code
    root.dir = langMeta.dir
    if (i18n.language !== langMeta.code) {
      i18n.changeLanguage(langMeta.code)
    }
  }, [language])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme === 'dark' ? 'dark' : 'light'
  }, [theme])

  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <Direction.DirectionProvider dir={dir}>
          <TooltipProvider delayDuration={200}>
            {children}
            <Toaster
              position={dir === 'rtl' ? 'bottom-left' : 'bottom-right'}
              theme={theme}
              richColors
              closeButton
            />
          </TooltipProvider>
        </Direction.DirectionProvider>
      </QueryClientProvider>
    </I18nextProvider>
  )
}
