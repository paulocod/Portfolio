import type { Locale } from '@/lib/i18n/locale'

export type Localized<T> = Readonly<Record<Locale, T>>
