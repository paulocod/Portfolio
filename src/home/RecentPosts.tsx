import { useLocale, useTranslations } from 'next-intl'
import { type Article, articles } from '../lab/content'
import { localizedHref } from '../layout/nav'
import SectionHead from './SectionHead'
import './home-posts.css'

const RecentPosts = ({ posts = articles.slice(0, 3) }: { posts?: readonly Article[] }) => {
  const t = useTranslations('Home')
  const labText = useTranslations('Lab')
  const layout = useTranslations('Layout')
  const locale = useLocale()

  return (
    <section className="home-section posts" aria-labelledby="posts-title">
      <div className="page-container">
        <SectionHead
          id="posts-title"
          title={t('Posts.Title')}
          eyebrow={t('Posts.Eyebrow')}
          jp="実験"
          href={localizedHref(locale, '/lab')}
          linkLabel={t('Posts.All')}
        />
        {posts.length > 0 ? (
          <ul className="posts__list">
            {posts.map((post) => (
              <li key={post.id} className="posts__item">
                <a
                  className="posts__link"
                  href={post.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="posts__meta">
                    {labText('Articles.Item.date')} · #{labText(`Articles.Tags.${post.tag}`)}
                  </span>
                  <span className="posts__title">{labText('Articles.Item.title')}</span>
                  <span className="posts__cta">
                    {t('Posts.Read')} <span aria-hidden="true">↗</span>
                    <span className="visually-hidden"> {layout('NewTab')}</span>
                  </span>
                </a>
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
