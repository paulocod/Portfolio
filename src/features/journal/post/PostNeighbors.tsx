import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import { focusRing } from '@/components/ui/styles'
import type { Neighbors } from '@/features/journal/lib/posts'
import { cn } from '@/lib/utils/cn'

const LINK = `group/neighbor flex flex-col gap-2 border-bw border-solid border-divider bg-surface p-3 text-text no-underline ${focusRing}`

const PostNeighbors = ({ neighbors }: { neighbors: Neighbors }) => {
  const t = useTranslations('Journal.Post')
  const locale = useLocale()
  const { older, newer } = neighbors
  if (!older && !newer) return null
  return (
    <nav
      className="flex max-w-[var(--measure-reading)] flex-col gap-3 laptop:grid laptop:grid-cols-[1fr_1fr] laptop:gap-4"
      aria-label={t('Neighbors')}
    >
      {older && (
        <Link
          className={LINK}
          href={localizedHref(locale, `/journal/${older.slug}`)}
          prefetch={false}
          rel="prev"
        >
          <span className="font-mono text-label tracking-label text-text-2 uppercase">
            <span aria-hidden="true">← </span>
            {t('Previous')}
          </span>{' '}
          <span className="font-display text-h3 leading-[1.1] font-bold tracking-h2 group-hover/neighbor:text-accent-text">
            {older.title}
          </span>
        </Link>
      )}
      {newer && (
        <Link
          className={cn(LINK, 'laptop:col-start-2 laptop:text-right')}
          href={localizedHref(locale, `/journal/${newer.slug}`)}
          prefetch={false}
          rel="next"
        >
          <span className="font-mono text-label tracking-label text-text-2 uppercase">
            {t('Next')}
            <span aria-hidden="true"> →</span>
          </span>{' '}
          <span className="font-display text-h3 leading-[1.1] font-bold tracking-h2 group-hover/neighbor:text-accent-text">
            {newer.title}
          </span>
        </Link>
      )}
    </nav>
  )
}

export default PostNeighbors
