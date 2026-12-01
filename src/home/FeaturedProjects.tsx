import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import Tag from '../ui/Tag'
import SectionHead from './SectionHead'
import './home-featured.css'

type Featured = { slug: string; code: string; name: string; tags: string[] }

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
  const [main, ...rest] = t.raw('Featured.Items') as Featured[]
  const caseHref = (slug: string) => localizedHref(locale, `/projetos/${slug}`)

  return (
    <section className="home-section featured" aria-labelledby="featured-title">
      <div className="page-container">
        <SectionHead
          id="featured-title"
          title={
            <>
              <span>{t('Featured.TitleA')}</span> <span>{t('Featured.TitleB')}</span>
            </>
          }
          eyebrow={t('Featured.Eyebrow')}
          jp="作品"
          href={localizedHref(locale, '/projetos')}
          linkLabel={t('Featured.All')}
        />
        <Link className="featured__card" href={caseHref(main.slug)} prefetch={false}>
          <span className="featured__label">
            {t('Featured.Label')} · {main.code}
          </span>
          <span className="featured__card-name">{main.name}</span>
          <span className="featured__summary">{t('Featured.Summary')}</span>
          <span className="featured__card-foot">
            <span className="featured__tags-list">
              {main.tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </span>
            <span className="featured__arrow">
              <ArrowUpRight />
            </span>
          </span>
        </Link>
        <ul className="featured__list">
          {rest.map((item) => (
            <li key={item.slug}>
              <Link className="featured__row" href={caseHref(item.slug)} prefetch={false}>
                <span className="featured__code">{item.code}</span>
                <span className="featured__name">{item.name}</span>
                <span className="featured__tags">{item.tags.join(' · ')}</span>
                <span className="featured__arrow">
                  <ArrowUpRight />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default FeaturedProjects
