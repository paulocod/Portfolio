import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import ButtonLink from '@/components/ui/ButtonLink'
import Eyebrow from '@/components/ui/Eyebrow'
import FilterChip from '@/components/ui/FilterChip'
import PageHero from '@/components/ui/PageHero'
import { focusRing } from '@/components/ui/styles'
import ViewToggle from '@/components/ui/ViewToggle'
import {
  filterPosts,
  JOURNAL_TYPES,
  type JournalQuery,
  journalHref,
} from '@/features/journal/lib/journalQuery'
import { PAGE_SIZE, pageCount, paginate } from '@/features/journal/lib/pagination'
import type { PostSummary } from '@/features/journal/lib/posts'
import { umamiEvent } from '@/lib/analytics/umami'
import { SUBJECTS } from '@/lib/content/journalSubjects'
import { isLocale, routing } from '@/lib/i18n/routing'
import BreadcrumbJsonLd from '@/lib/seo/BreadcrumbJsonLd'
import { cn } from '@/lib/utils/cn'
import BodySearch from './BodySearch'
import Pagination from './Pagination'
import PostCard from './PostCard'
import PostFeature from './PostFeature'
import PostRow from './PostRow'
import { LABEL, SWAP } from './styles'

const CHANNEL =
  'inline-flex min-h-[44px] items-center border-bw border-solid border-divider bg-elevated px-3 py-2 font-mono text-caption font-bold tracking-label text-text no-underline uppercase tablet:min-h-0 tablet:bg-transparent tablet:text-label tablet:font-[400] tablet:text-text-2'

const CHANNEL_LINK = cn(
  'hover:border-accent hover:bg-accent hover:text-on-accent tablet:hover:bg-accent tablet:hover:text-on-accent',
  'focus-visible:border-accent focus-visible:bg-accent focus-visible:text-on-accent tablet:focus-visible:bg-accent tablet:focus-visible:text-on-accent',
  focusRing,
)

const SUBMIT =
  'absolute size-[1px] overflow-hidden whitespace-nowrap [clip-path:inset(50%)] focus-visible:static focus-visible:h-[46px] focus-visible:w-auto focus-visible:overflow-visible focus-visible:border-bw focus-visible:border-solid focus-visible:border-border focus-visible:bg-surface focus-visible:px-3 focus-visible:font-mono focus-visible:text-sm focus-visible:font-bold focus-visible:text-text focus-visible:uppercase focus-visible:[clip-path:none]'

const GROUP = 'm-0 flex min-w-0 flex-col gap-2 border-0 p-0 tablet:flex-row tablet:items-center'

const CHIPS =
  '-m-1 flex flex-nowrap gap-2 overflow-x-auto p-1 tablet:flex-wrap tablet:overflow-x-visible [&>*]:flex-none'

const LIST = 'm-0 list-none border-b-bw border-solid border-divider p-0'

const FILTERS_ID = 'journal-filtros'

const RECENT = 3

type Props = {
  query: JournalQuery
  posts: readonly PostSummary[]
  page?: number
  pageSize?: number
}

const JournalPage = ({ query, posts, page = 1, pageSize = PAGE_SIZE }: Props) => {
  const t = useTranslations('Journal')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  const matches = filterPosts(posts, query, locale)
  const slice = paginate(matches, page, pageSize) ?? {
    items: [],
    page,
    pages: pageCount(matches.length, pageSize),
  }
  const visible = slice.items
  const isList = query.view === 'lista'
  const [featured, ...cards] = visible

  return (
    <>
      <BreadcrumbJsonLd page="journal" />
      <PageHero
        labelledBy="journal-title"
        dots="always"
        className="flex flex-col gap-4 py-6 tablet:flex-row tablet:items-end tablet:justify-between"
      >
        <div className="flex flex-col gap-4">
          <Eyebrow from="tablet">
            {t('Eyebrow')} <span lang="ja">記事</span>
          </Eyebrow>
          <h1
            id="journal-title"
            className="m-0 font-display text-display-l leading-display-xl font-bold tracking-display-l uppercase"
          >
            {t('Title')}
          </h1>
        </div>
        <p className="m-0 flex flex-wrap gap-2 tablet:pb-2">
          <a
            className={cn(CHANNEL, CHANNEL_LINK)}
            href={localizedHref(locale, '/journal/feed.xml')}
            type="application/rss+xml"
            title={t('RssLabel')}
            {...umamiEvent('rss-subscribe', { onde: 'lista' })}
          >
            {t('Rss')}
          </a>
          <span className={CHANNEL}>{t('Newsletter')}</span>
        </p>
      </PageHero>
      <section className="bg-bg text-text" aria-label={t('ListLabel')}>
        <div className="page-container flex flex-col gap-4 py-6 tablet:gap-5">
          <form
            id={FILTERS_ID}
            className="flex flex-col gap-4 tablet:gap-3"
            method="get"
            action={`${localizedHref(locale, '/journal')}#${FILTERS_ID}`}
            aria-label={t('FiltersLabel')}
          >
            {query.type && <input type="hidden" name="tipo" value={query.type} />}
            {query.subject && <input type="hidden" name="assunto" value={query.subject} />}
            {isList && <input type="hidden" name="vista" value="lista" />}
            <div className="flex items-start gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <BodySearch defaultValue={query.q} />
              </div>
              <button type="submit" className={cn(SUBMIT, focusRing)}>
                {t('SearchSubmit')}
              </button>
              <div className="hidden tablet:flex tablet:items-center tablet:gap-3">
                <span className={LABEL} aria-hidden="true">
                  {t('ViewLabel')}
                </span>
                <ViewToggle
                  value={isList ? 'list' : 'grid'}
                  name="vista"
                  values={{ grid: 'grade', list: 'lista' }}
                  label={t('ViewLabel')}
                  gridLabel={t('ViewGrid')}
                  listLabel={t('ViewList')}
                />
              </div>
            </div>
            <div className="flex flex-col gap-3 tablet:flex-row tablet:flex-wrap tablet:items-center tablet:gap-x-5">
              <fieldset className={GROUP} aria-label={t('TypeLabel')}>
                <span className={cn(LABEL, 'tablet:mr-2')} aria-hidden="true">
                  {t('TypeLabel')}
                </span>
                <span className={CHIPS}>
                  <FilterChip type="submit" name="tipo" value="" pressed={query.type === null}>
                    {t('Types.all')}
                  </FilterChip>
                  {JOURNAL_TYPES.map((type) => (
                    <FilterChip
                      key={type}
                      type="submit"
                      name="tipo"
                      value={type}
                      pressed={query.type === type}
                    >
                      {t(`Types.${type}`)}
                    </FilterChip>
                  ))}
                </span>
              </fieldset>
              <fieldset className={GROUP} aria-label={t('SubjectLabel')}>
                <span className={cn(LABEL, 'tablet:mr-2')} aria-hidden="true">
                  {t('SubjectLabel')}
                </span>
                <span className={CHIPS}>
                  <FilterChip
                    type="submit"
                    name="assunto"
                    value=""
                    pressed={query.subject === null}
                  >
                    {t('SubjectAll')}
                  </FilterChip>
                  {SUBJECTS.map((subject) => (
                    <FilterChip
                      key={subject.id}
                      type="submit"
                      name="assunto"
                      value={subject.id}
                      pressed={query.subject === subject.id}
                    >
                      {subject[locale]}
                    </FilterChip>
                  ))}
                </span>
              </fieldset>
            </div>
            <p className={cn(LABEL, 'tablet:visually-hidden')}>
              {t('Count', { count: matches.length })}
            </p>
          </form>
          {matches.length === 0 ? (
            <>
              <section
                className={cn(
                  'flex flex-col items-start gap-3 border-bw border-solid border-divider bg-surface p-4 shadow-2 tablet:max-w-[560px]',
                  SWAP,
                )}
                aria-labelledby="journal-empty-title"
              >
                <h2
                  id="journal-empty-title"
                  className="m-0 font-display text-[1.875rem] leading-h2 font-bold tracking-display-l"
                >
                  {query.q ? t('Empty.Search', { query: query.q }) : t('Empty.Filters')}
                </h2>
                <p className="m-0 leading-body text-text-2">{t('Empty.Text')}</p>
                <ButtonLink
                  variant="secondary"
                  href={journalHref(locale, { view: query.view, type: null, subject: null, q: '' })}
                >
                  {t('Empty.Clear')}
                </ButtonLink>
              </section>
              <section
                className={cn('flex flex-col gap-3', SWAP)}
                aria-labelledby="journal-recent-title"
              >
                <h2 id="journal-recent-title" className={LABEL}>
                  {t('Empty.Recent')}
                </h2>
                <ul className={LIST} aria-label={t('Empty.Recent')}>
                  {posts.slice(0, RECENT).map((post) => (
                    <PostRow key={post.slug} post={post} level="h3" />
                  ))}
                </ul>
              </section>
            </>
          ) : (
            <>
              {!isList && (
                <div className={cn('hidden tablet:flex tablet:flex-col tablet:gap-5', SWAP)}>
                  {featured && <PostFeature post={featured} />}
                  {cards.length > 0 && (
                    <ul
                      className="m-0 grid list-none grid-cols-[repeat(2,minmax(0,1fr))] gap-4 p-0 laptop:grid-cols-[repeat(3,minmax(0,1fr))]"
                      aria-label={t('ListLabel')}
                    >
                      {cards.map((post) => (
                        <PostCard key={post.slug} post={post} />
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <ul
                className={cn(LIST, !isList && 'tablet:hidden', SWAP)}
                aria-label={t('ListLabel')}
              >
                {visible.map((post) => (
                  <PostRow key={post.slug} post={post} />
                ))}
              </ul>
              <Pagination query={query} page={slice.page} pages={slice.pages} />
            </>
          )}
        </div>
      </section>
    </>
  )
}

export default JournalPage
