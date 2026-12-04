import { createTranslator } from 'next-intl'
import type { PostSummary } from '@/lib/content/journalPost'
import { subjectLabel } from '@/lib/content/journalSubjects'
import type { Locale } from '@/lib/i18n/routing'
import { siteUrl } from '@/lib/utils/siteUrl'
import { messages } from '@/messages'

export const OG_SIZE = { width: 1200, height: 630 }

export type OgCardData = {
  variant: 'name' | 'post'
  brand: string
  headline: string
  lead: string
  tag: string
  meta: string[]
}

const translator = (locale: Locale) =>
  createTranslator({ locale, messages: messages[locale], namespace: 'Seo.Og' })

const domain = () => `· ${new URL(siteUrl).host}`

export const defaultCard = (locale: Locale): OgCardData => {
  const t = translator(locale)
  return {
    variant: 'name',
    brand: messages[locale].Seo.SiteName,
    headline: messages[locale].Seo.SiteName,
    lead: t('Tagline'),
    tag: t('Tag'),
    meta: [t('Role'), domain()],
  }
}

export const postCard = (locale: Locale, post: PostSummary): OgCardData => {
  const t = translator(locale)
  return {
    variant: 'post',
    brand: messages[locale].Seo.SiteName,
    headline: post.title,
    lead: post.summary,
    tag: t(post.type),
    meta: [
      `${subjectLabel(post.subject, locale)} · ${t('Minutes', { minutes: post.readingMinutes })}`,
      domain(),
    ],
  }
}
