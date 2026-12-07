import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import type { PostSummary } from '@/features/journal/lib/posts'

const usePostLink = (post: PostSummary) => {
  const t = useTranslations('Journal')
  const locale = useLocale()
  return { t, href: localizedHref(locale, `/journal/${post.slug}`) }
}

export default usePostLink
