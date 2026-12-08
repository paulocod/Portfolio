import type { Locale } from '@/lib/i18n/locale'
import { PROJECTS_DATA } from './data/projects'
import type { Localized } from './localized'
import { resolveStack, type StackId, type StackItem } from './stack'

export type ProjectText = {
  readonly title: string
  readonly summary: string
  readonly tags: readonly string[]
}

export type ProjectImage = {
  readonly src: string
  readonly width: number
  readonly height: number
  readonly alt: Localized<string>
  readonly focus?: 'top'
}

export type ProjectTheme = 'backend' | 'mobile' | 'open-source' | 'comunidade'

export type ProjectContent = {
  readonly slug: string
  readonly theme: ProjectTheme
  readonly year: string
  readonly featured: boolean
  readonly stack: readonly StackId[]
  readonly repository?: string
  readonly url?: string
  readonly image?: ProjectImage
  readonly text: Localized<ProjectText>
}

export type Project = Omit<ProjectContent, 'stack' | 'text' | 'image'> &
  ProjectText & {
    readonly stack: readonly StackItem[]
    readonly image?: Omit<ProjectImage, 'alt'> & { readonly alt: string }
  }

export const PROJECT_CONTENT: readonly ProjectContent[] = PROJECTS_DATA

const toProject = (entry: ProjectContent, locale: Locale): Project => {
  const { stack, text, image, ...base } = entry
  return {
    ...base,
    ...text[locale],
    stack: resolveStack(stack),
    ...(image ? { image: { ...image, alt: image.alt[locale] } } : {}),
  }
}

export const getProjects = (locale: Locale): readonly Project[] =>
  PROJECT_CONTENT.map((entry) => toProject(entry, locale))

export const getFeaturedProjects = (locale: Locale): readonly Project[] =>
  PROJECT_CONTENT.filter((entry) => entry.featured).map((entry) => toProject(entry, locale))
