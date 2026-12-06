import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { buttonClassName } from '@/components/ui/Button'
import { type JournalQuery, journalHref } from '@/features/journal/lib/journalQuery'
import { cn } from '@/lib/utils/cn'

type Props = {
  query: JournalQuery
  page: number
  pages: number
}

const STEP = cn(buttonClassName('secondary'), 'justify-center')

const PREVIOUS = cn(STEP, 'justify-self-start')

const NEXT = cn(STEP, 'justify-self-end')

const Pagination = ({ query, page, pages }: Props) => {
  const t = useTranslations('Journal.Pagination')
  const locale = useLocale()
  if (pages <= 1) return null

  return (
    <nav
      aria-label={t('Label')}
      className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t-bw border-solid border-divider pt-4"
    >
      {page > 1 ? (
        <Link
          className={PREVIOUS}
          href={journalHref(locale, query, page - 1)}
          prefetch={false}
          rel="prev"
          data-variant="secondary"
        >
          <span aria-hidden="true">← </span>
          {t('Previous')}
        </Link>
      ) : (
        <span />
      )}
      <p className="col-start-2 m-0 text-center font-mono text-label font-bold tracking-label text-text-2 uppercase">
        {t('Status', { page, pages })}
      </p>
      {page < pages ? (
        <Link
          className={NEXT}
          href={journalHref(locale, query, page + 1)}
          prefetch={false}
          rel="next"
          data-variant="secondary"
        >
          {t('Next')}
          <span aria-hidden="true"> →</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}

export default Pagination
