import { contactLinks } from '../data/contactLinks'
import { OPEN_SOURCE_URL } from '../projects/projects'

export type ArticleTag = 'arquitetura' | 'infra' | 'ia' | 'carreira' | 'dados'

export type FrontId = 'pessoais' | 'open-source' | 'ia' | 'self-hosting' | 'estudos'

export type Article = { tag: ArticleTag; href: string }

export type Front = { id: FrontId; href: string }

const ARTICLE_TAGS: readonly ArticleTag[] = ['arquitetura', 'infra', 'ia', 'carreira', 'dados']

const FRONT_IDS: readonly FrontId[] = ['pessoais', 'open-source', 'ia', 'self-hosting', 'estudos']

export const articles: readonly Article[] = ARTICLE_TAGS.map((tag) => ({
  tag,
  href: contactLinks.medium,
}))

export const fronts: readonly Front[] = FRONT_IDS.map((id) => ({ id, href: OPEN_SOURCE_URL }))
