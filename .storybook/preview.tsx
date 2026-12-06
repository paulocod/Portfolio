import type { Preview } from '@storybook/nextjs-vite'
import { NextIntlClientProvider } from 'next-intl'
import { useEffect } from 'react'
import { en, pt } from '@/messages'
import '../src/styles/globals.css'

const catalogs = { en, pt }

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Tema',
      toolbar: {
        icon: 'circlehollow',
        items: [
          { value: 'dark', title: 'Escuro' },
          { value: 'light', title: 'Claro' },
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      description: 'Idioma',
      toolbar: {
        icon: 'globe',
        items: [
          { value: 'en', title: 'English' },
          { value: 'pt', title: 'Português' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'dark', locale: 'en' },
  decorators: [
    (Story, { globals }) => {
      const locale = globals.locale === 'pt' ? 'pt' : 'en'
      useEffect(() => {
        document.documentElement.dataset.theme = globals.theme === 'light' ? 'light' : 'dark'
        document.documentElement.lang = locale
      }, [globals.theme, locale])
      return (
        <NextIntlClientProvider locale={locale} messages={catalogs[locale]}>
          <Story />
        </NextIntlClientProvider>
      )
    },
  ],
  parameters: { layout: 'centered' },
}

export default preview
