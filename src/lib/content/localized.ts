import type { Locale } from '../utils/locale'

export type Localized<T> = Readonly<Record<Locale, T>>
