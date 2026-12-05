import type { Locale } from '@/lib/utils/locale'

export type Localized<T> = Readonly<Record<Locale, T>>
