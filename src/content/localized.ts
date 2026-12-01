import type { Locale } from '../i18n/routing'

export type Localized<T> = Readonly<Record<Locale, T>>
