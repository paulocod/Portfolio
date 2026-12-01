import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { isLocale, routing } from '../i18n/routing'
import PostAuthor from '../journal/PostAuthor'
import PostMedia from '../journal/PostMedia'
import PostMeta from '../journal/PostMeta'
import { getPosts, type PostSummary } from '../journal/posts'
import { localizedHref } from '../layout/nav'
import { buttonClassName } from '../ui/Button'
import SectionHead from './SectionHead'
import './home-posts.css'

const RECENT = 2

const RecentPosts = ({ posts }: { posts?: readonly PostSummary[] }) => {
  const t = useTranslations('Home')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  const items = (posts ?? getPosts(locale)).slice(0, RECENT)

  return (
    <section className="home-section posts" aria-labelledby="posts-title">
      <div className="page-container">
        <SectionHead
          id="posts-title"
          title={t('Posts.Title')}
          eyebrow={t('Posts.Eyebrow')}
          jp="記事"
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
                  aria-labelledby={`post-${post.slug}-title`}
                >
                  <PostMedia
                    post={post}
                    className="posts__media"
                    sizes="(min-width: 1024px) 50vw, 100vw"
                  />
                  <div className="posts__body">
                    <PostMeta post={post} minutes className="post-meta" />
                    <h3 id={`post-${post.slug}-title`} className="posts__title">
                      {post.title}
                    </h3>
                    <span className="posts__summary">{post.summary}</span>
                    <PostAuthor id={post.author} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="posts__empty">{t('Posts.Empty')}</p>
        )}
        <Link
          className={`${buttonClassName('secondary')} posts__more`}
          href={localizedHref(locale, '/journal')}
          prefetch={false}
        >
          {t('Posts.More')}
        </Link>
      </div>
    </section>
  )
}

export default RecentPosts
