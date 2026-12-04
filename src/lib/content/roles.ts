import type { Locale } from '@/lib/utils/locale'
import { ROLES_DATA } from './data/roles'
import type { Localized } from './localized'
import { resolveStack, type StackId, type StackItem } from './stack'

export type RoleText = {
  readonly company: string
  readonly title: string
  readonly shortTitle: string
  readonly headline: string
  readonly responsibilities: readonly string[]
  readonly contributions: readonly string[]
}

export type RoleImageContent = {
  readonly src: string
  readonly width: number
  readonly height: number
  readonly alt: Localized<string>
}

export type RoleImage = Omit<RoleImageContent, 'alt'> & { readonly alt: string }

export type RoleStackEntry = StackId | { readonly custom: string }

export type CustomStackItem = { readonly name: string; readonly custom: true }

export type KnownStackItem = StackItem & { readonly custom: false }

export type RoleStackItem = KnownStackItem | CustomStackItem

export type RoleContent = {
  readonly slug: string
  readonly start: string
  readonly end?: string
  readonly stack: readonly RoleStackEntry[]
  readonly image?: RoleImageContent
  readonly text: Localized<RoleText>
}

export type Role = Omit<RoleContent, 'stack' | 'image' | 'text'> &
  RoleText & {
    readonly current: boolean
    readonly stack: readonly RoleStackItem[]
    readonly image?: RoleImage
  }

export const ROLE_CONTENT: readonly RoleContent[] = ROLES_DATA

const resolveRoleStack = (entries: readonly RoleStackEntry[]): readonly RoleStackItem[] =>
  entries.map((entry) =>
    typeof entry === 'string'
      ? { ...resolveStack([entry])[0], custom: false }
      : { name: entry.custom, custom: true },
  )

export const toRole = (entry: RoleContent, locale: Locale): Role => {
  const { stack, image, text, ...base } = entry
  return {
    ...base,
    ...text[locale],
    current: entry.end === undefined,
    stack: resolveRoleStack(stack),
    ...(image ? { image: { ...image, alt: image.alt[locale] } } : {}),
  }
}

export const getRoles = (locale: Locale): readonly Role[] =>
  ROLE_CONTENT.map((entry) => toRole(entry, locale))

export const getRole = (locale: Locale, slug: string): Role | undefined => {
  const entry = ROLE_CONTENT.find((item) => item.slug === slug)
  return entry ? toRole(entry, locale) : undefined
}
