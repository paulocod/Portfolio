import type { Locale } from '@/lib/i18n/locale'
import { PROJECTS_DATA } from './data/projects'
import type { Localized } from './localized'
import { resolveStack, type StackId, type StackItem } from './stack'

export const PROJECT_SECTIONS = [
  'context',
  'problem',
  'constraints',
  'architecture',
  'decisions',
  'result',
  'out-of-scope',
  'learnings',
] as const

export type ProjectSection = (typeof PROJECT_SECTIONS)[number]

export const PROJECT_VISUALS = ['diagram', 'screenshot', 'none'] as const

export type ProjectVisualKind = (typeof PROJECT_VISUALS)[number]

export type ProjectCaption = { readonly alt: string; readonly caption: string }

export type ProjectVisualContent =
  | { readonly kind: 'none' }
  | { readonly kind: 'diagram'; readonly text: Localized<ProjectCaption> }
  | {
      readonly kind: 'screenshot'
      readonly src: string
      readonly width: number
      readonly height: number
      readonly text: Localized<ProjectCaption>
    }

export type ProjectVisual =
  | { readonly kind: 'none' }
  | ({ readonly kind: 'diagram' } & ProjectCaption)
  | ({
      readonly kind: 'screenshot'
      readonly src: string
      readonly width: number
      readonly height: number
    } & ProjectCaption)

export type ProjectHighlight = {
  readonly context: string
  readonly decision: string
  readonly result: string
}

export type ProjectText = {
  readonly title: string
  readonly summary: string
  readonly tags: readonly string[]
  readonly role: string
  readonly period: string
  readonly outcome: string
  readonly highlight: ProjectHighlight
  readonly sections: Readonly<Record<ProjectSection, readonly string[]>>
}

export type ProjectKind = 'case' | 'open'

export type ProjectTheme = 'backend' | 'infra' | 'iot' | 'open-source'

export type ProjectContent = {
  readonly slug: string
  readonly kind: ProjectKind
  readonly theme: ProjectTheme
  readonly year: string
  readonly featured: boolean
  readonly stack: readonly StackId[]
  readonly repository?: string
  readonly url?: string
  readonly visual: ProjectVisualContent
  readonly text: Localized<ProjectText>
}

export type Project = Omit<ProjectContent, 'stack' | 'visual' | 'text'> &
  ProjectText & {
    readonly stack: readonly StackItem[]
    readonly visual: ProjectVisual
  }

export const PROJECT_CONTENT: readonly ProjectContent[] = PROJECTS_DATA

export const resolveVisual = (visual: ProjectVisualContent, locale: Locale): ProjectVisual => {
  if (visual.kind === 'none') return visual
  const { text, ...rest } = visual
  return { ...rest, ...text[locale] }
}

const toProject = (entry: ProjectContent, locale: Locale): Project => {
  const { stack, visual, text, ...base } = entry
  return {
    ...base,
    ...text[locale],
    stack: resolveStack(stack),
    visual: resolveVisual(visual, locale),
  }
}

export const getProjects = (locale: Locale): readonly Project[] =>
  PROJECT_CONTENT.map((entry) => toProject(entry, locale))

export const getFeaturedProjects = (locale: Locale): readonly Project[] =>
  PROJECT_CONTENT.filter((entry) => entry.featured).map((entry) => toProject(entry, locale))
