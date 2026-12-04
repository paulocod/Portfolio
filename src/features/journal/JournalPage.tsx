import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../../components/layout/nav'
import ButtonLink from '../../components/ui/ButtonLink'
import FilterChip from '../../components/ui/FilterChip'
import SearchField from '../../components/ui/SearchField'
import ViewToggle from '../../components/ui/ViewToggle'
import { SUBJECTS } from '../../lib/content/journalSubjects'
import { isLocale, routing } from '../../lib/i18n/routing'
import {
  filterPosts,
  JOURNAL_TYPES,
  type JournalQuery,
  journalHref,
  QUERY_MAX,
} from './journalQuery'
import PostCard from './PostCard'
import PostFeature from './PostFeature'
import PostRow from './PostRow'
import type { PostSummary } from './posts'
import './journal.css'
import '../../lib/motion/list-swap.css'

const FILTERS_ID = 'journal-filtros'

const RECENT = 3

type Props = {
  query: JournalQuery
  posts: readonly PostSummary[]
}

const JournalPage = ({ query, posts }: Props) => {
  const t = useTranslations('Journal')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  const visible = filterPosts(posts, query, locale)
  const isList = query.view === 'lista'
  const [featured, ...cards] = visible

  return (
    <>
      <section className="journal-hero" aria-labelledby="journal-title">
        <div className="journal-hero__dots" aria-hidden="true" />
        <div className="page-container journal-hero__inner">
          <div className="journal-hero__heading">
            <p className="journal-hero__eyebrow">
              <span className="journal-hero__dot" aria-hidden="true" />
              {t('Eyebrow')} <span lang="ja">記事</span>
            </p>
            <h1 id="journal-title" className="journal-hero__title">
              {t('Title')}
            </h1>
          </div>
          <p className="journal-hero__channels">
            <a
              className="journal-hero__channel"
              href={localizedHref(locale, '/journal/feed.xml')}
              type="application/rss+xml"
              title={t('RssLabel')}
            >
              {t('Rss')}
            </a>
            <span className="journal-hero__channel journal-hero__channel--soon">
              {t('Newsletter')}
            </span>
          </p>
        </div>
      </section>
      <section className="journal" aria-label={t('ListLabel')}>
        <div className="page-container journal__body">
          <form
            id={FILTERS_ID}
            className="journal__filters"
            method="get"
            action={`${localizedHref(locale, '/journal')}#${FILTERS_ID}`}
            aria-label={t('FiltersLabel')}
          >
            {query.type && <input type="hidden" name="tipo" value={query.type} />}
            {query.subject && <input type="hidden" name="assunto" value={query.subject} />}
            {isList && <input type="hidden" name="vista" value="lista" />}
            <div className="journal__row">
              <div className="journal__search">
                <SearchField
                  label={t('SearchLabel')}
                  hideLabel
                  name="q"
                  defaultValue={query.q}
                  placeholder={t('SearchPlaceholder')}
                  maxLength={QUERY_MAX}
                />
              </div>
              <button type="submit" className="journal__submit">
                {t('SearchSubmit')}
              </button>
              <div className="journal__view">
                <span className="journal__label" aria-hidden="true">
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
            <div className="journal__groups">
              <fieldset className="journal__group" aria-label={t('TypeLabel')}>
                <span className="journal__label" aria-hidden="true">
                  {t('TypeLabel')}
                </span>
                <span className="journal__chips">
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
              <fieldset className="journal__group" aria-label={t('SubjectLabel')}>
                <span className="journal__label" aria-hidden="true">
                  {t('SubjectLabel')}
                </span>
                <span className="journal__chips">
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
            <p className="journal__count">{t('Count', { count: visible.length })}</p>
          </form>
          {visible.length === 0 ? (
            <>
              <section className="journal-empty" aria-labelledby="journal-empty-title">
                <h2 id="journal-empty-title" className="journal-empty__title">
                  {query.q ? t('Empty.Search', { query: query.q }) : t('Empty.Filters')}
                </h2>
                <p className="journal-empty__text">{t('Empty.Text')}</p>
                <ButtonLink
                  variant="secondary"
                  className="journal-empty__clear"
                  href={journalHref(locale, { view: query.view, type: null, subject: null, q: '' })}
                >
                  {t('Empty.Clear')}
                </ButtonLink>
              </section>
              <section className="journal-recent" aria-labelledby="journal-recent-title">
                <h2 id="journal-recent-title" className="journal__label journal-recent__title">
                  {t('Empty.Recent')}
                </h2>
                <ul className="journal__list" aria-label={t('Empty.Recent')}>
                  {posts.slice(0, RECENT).map((post) => (
                    <PostRow key={post.slug} post={post} level="h3" />
                  ))}
                </ul>
              </section>
            </>
          ) : (
            <>
              {!isList && (
                <div className="journal__grid-view">
                  {featured && <PostFeature post={featured} />}
                  {cards.length > 0 && (
                    <ul className="journal__grid" aria-label={t('ListLabel')}>
                      {cards.map((post) => (
                        <PostCard key={post.slug} post={post} />
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <ul
                className={isList ? 'journal__list' : 'journal__list journal__list--compact'}
                aria-label={t('ListLabel')}
              >
                {visible.map((post) => (
                  <PostRow key={post.slug} post={post} />
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  )
}

export default JournalPage
