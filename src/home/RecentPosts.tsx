import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { isLocale, routing } from '../i18n/routing'
import { formatPostDate } from '../journal/format'
import { getPosts, type PostSummary } from '../journal/posts'
import { subjectLabel } from '../journal/subjects'
import { localizedHref } from '../layout/nav'
import SectionHead from './SectionHead'
import './home-posts.css'

const RecentPosts = ({ posts }: { posts?: readonly PostSummary[] }) => {
  const t = useTranslations('Home')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  const items = posts ?? getPosts(locale).slice(0, 3)

  return (
    <section className="home-section posts" aria-labelledby="posts-title">
      <div className="page-container">
        <SectionHead
          id="posts-title"
          title={t('Posts.Title')}
          eyebrow={t('Posts.Eyebrow')}
          jp="実験"
          href={localizedHref(locale, '/journal')}
          linkLabel={t('Posts.All')}
        />
        {items.length > 0 ? (
          <ul className="posts__list">
            {items.map((post) => (
              <li key={post.slug} className="posts__item">
                <Link
                  className="posts__link"
                  href={localizedHref(locale, `/journal/${post.slug}`)}
                  prefetch={false}
                >
                  <span className="posts__meta">
                    <time dateTime={post.date}>{formatPostDate(post.date, locale)}</time> · #
                    {subjectLabel(post.subject, locale)}
                  </span>
                  <span className="posts__title">{post.title}</span>
                  <span className="posts__cta">
                    {t('Posts.Read')} <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="posts__empty">{t('Posts.Empty')}</p>
        )}
      </div>
    </section>
  )
}

export default RecentPosts
