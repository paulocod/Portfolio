import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'

type Featured = { code: string; name: string; tags: string }

const ArrowUpRight = () => (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="square"
  >
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
)

const FeaturedProjects = () => {
  const t = useTranslations('Home')
  const locale = useLocale()
  const href = localizedHref(locale, '/projetos')
  const items = t.raw('FeaturedProjects') as Featured[]

  return (
    <section className="home-section featured" aria-labelledby="featured-title">
      <div className="page-container">
        <header className="featured__head">
          <h2 id="featured-title" className="featured__title">
            <span>{t('FeaturedTitleA')}</span> <span>{t('FeaturedTitleB')}</span>
          </h2>
          <div className="featured__aside">
            <p className="featured__eyebrow">
              {t('FeaturedEyebrow')} <span lang="ja">作品</span>
            </p>
            <Link className="featured__all featured__all--head" href={href} prefetch={false}>
              <span className="featured__all-text">
                {t('FeaturedAll')} <span aria-hidden="true">→</span>
              </span>
            </Link>
          </div>
        </header>
        <ul className="featured__list">
          {items.map((item) => (
            <li key={item.name}>
              <Link className="featured__row" href={href} prefetch={false}>
                <span className="featured__code">{item.code}</span>
                <span className="featured__name">{item.name}</span>
                <span className="featured__tags">{item.tags}</span>
                <span className="featured__arrow">
                  <ArrowUpRight />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link className="featured__all featured__all--foot" href={href} prefetch={false}>
          <span className="featured__all-text">
            {t('FeaturedAll')} <span aria-hidden="true">→</span>
          </span>
        </Link>
      </div>
    </section>
  )
}

export default FeaturedProjects
