import type { Locale } from '../i18n/routing'
import { ROLES_DATA } from './data/roles'
import type { Localized } from './localized'
import { getStackItem, type StackId, type StackItem } from './stack'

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

export type RoleContent = {
  readonly slug: string
  readonly start: string
  readonly end?: string
  readonly stack: readonly StackId[]
  readonly image?: RoleImageContent
  readonly text: Localized<RoleText>
}

export type Role = Omit<RoleContent, 'stack' | 'image' | 'text'> &
  RoleText & {
    readonly current: boolean
    readonly stack: readonly StackItem[]
    readonly image?: RoleImage
  }

export const ROLE_CONTENT: readonly RoleContent[] = ROLES_DATA

export const toRole = (entry: RoleContent, locale: Locale): Role => {
  const { stack, image, text, ...base } = entry
  return {
    ...base,
    ...text[locale],
    current: entry.end === undefined,
    stack: stack.flatMap((id) => {
      const item = getStackItem(id)
      return item ? [item] : []
    }),
    ...(image ? { image: { ...image, alt: image.alt[locale] } } : {}),
  }
}

export const getRoles = (locale: Locale): readonly Role[] =>
  ROLE_CONTENT.map((entry) => toRole(entry, locale))

export const getRole = (locale: Locale, slug: string): Role | undefined => {
  const entry = ROLE_CONTENT.find((item) => item.slug === slug)
  return entry ? toRole(entry, locale) : undefined
}
