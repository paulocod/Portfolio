import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import { projects } from '../projects/projects'
import Tag from '../ui/Tag'
import { FEATURED_SLUGS, type FeaturedSlug } from './featured'
import SectionHead from './SectionHead'
import './home-featured.css'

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
  const project = useTranslations('Projects')
  const code = project('Code')
  const items = FEATURED_SLUGS.filter((slug) =>
    projects.some((entry) => entry.slug === slug && entry.kind === 'case'),
  ).map((slug: FeaturedSlug) => ({
    slug,
    href: localizedHref(locale, `/projetos/${slug}`),
    name: project(`Items.${slug}.title`),
    text: project(`Items.${slug}.text`),
    tags: project.raw(`Items.${slug}.tags`) as string[],
  }))
  const [main, ...rest] = items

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
        <Link className="featured__card" href={main.href} prefetch={false}>
          <span className="featured__label">
            {t('Featured.Label')} · {code}
          </span>
          <span className="featured__card-name">{main.name}</span>
          <span className="featured__summary">{main.text}</span>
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
              <Link className="featured__row" href={item.href} prefetch={false}>
                <span className="featured__code">{code}</span>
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
