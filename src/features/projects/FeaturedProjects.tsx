import Image from 'next/image'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../../components/layout/nav'
import SectionHead from '../../components/section-head/SectionHead'
import { buttonClassName } from '../../components/ui/Button'
import ButtonLink from '../../components/ui/ButtonLink'
import Tag from '../../components/ui/Tag'
import Wireframe from '../../components/wireframe/Wireframe'
import { getFeaturedProjects, type Project } from '../../lib/content/projects'
import { isLocale, routing } from '../../lib/i18n/routing'
import './featured-projects.css'

const MAIN_TITLE = 'featured-main-title'

const Media = ({ project, placeholder }: { project: Project; placeholder: string }) => {
  const { visual } = project
  const wire = (
    <span className="featured__wire" aria-hidden="true">
      <Wireframe />
    </span>
  )
  if (visual.kind === 'screenshot')
    return (
      <figure className="featured__media">
        <Image
          className="featured__art"
          src={visual.src}
          width={visual.width}
          height={visual.height}
          alt={visual.alt}
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
        <figcaption className="featured__caption">{visual.caption}</figcaption>
        {wire}
      </figure>
    )
  return (
    <div
      className="featured__media"
      {...(visual.kind === 'diagram' ? { role: 'img', 'aria-label': visual.alt } : {})}
    >
      <span className="featured__caption" aria-hidden="true">
        {placeholder}
      </span>
      {wire}
    </div>
  )
}

const FeaturedProjects = ({ projects }: { projects?: readonly Project[] }) => {
  const t = useTranslations('Home')
  const project = useTranslations('Projects')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  const [main, ...rest] = (projects ?? getFeaturedProjects(locale)).filter(
    (item) => item.featured && item.kind === 'case',
  )
  const href = (slug: string) => localizedHref(locale, `/projetos/${slug}`)

  return (
    <section className="home-section featured" aria-labelledby="featured-title">
      <div className="page-container">
        <SectionHead
          id="featured-title"
          title={t('Featured.Title')}
          eyebrow={t('Featured.Eyebrow')}
          jp="作品"
          href={localizedHref(locale, '/projetos')}
          linkLabel={t('Featured.All')}
        />
        {main ? (
          <>
            <article className="featured__card" aria-labelledby={MAIN_TITLE}>
              <Media project={main} placeholder={t('Featured.Diagram')} />
              <div className="featured__body">
                <p className="featured__label">
                  {main.year} · {project('Kinds.case')}
                </p>
                <h3 id={MAIN_TITLE} className="featured__title">
                  {main.title}
                </h3>
                <dl className="featured__facts">
                  {(
                    [
                      ['Context', main.highlight.context],
                      ['Decision', main.highlight.decision],
                      ['Result', main.highlight.result],
                    ] as const
                  ).map(([key, value]) => (
                    <div key={key} className="featured__fact">
                      <dt>{t(`Featured.${key}`)}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <span className="featured__tags">
                  {main.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </span>
                <ButtonLink className="featured__cta" href={href(main.slug)}>
                  {project('ReadCase')} <span aria-hidden="true">→</span>
                </ButtonLink>
              </div>
            </article>
            <ul className="featured__list">
              {rest.slice(0, 2).map((item) => (
                <li key={item.slug}>
                  <Link className="featured__row" href={href(item.slug)} prefetch={false}>
                    <span className="featured__year">{item.year}</span>
                    <span className="featured__name">{item.title}</span>
                    <span className="featured__row-tags">{item.tags.join(' · ')}</span>
                    <span className="featured__arrow" aria-hidden="true">
                      ↗
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <Link
          className={`${buttonClassName('secondary')} featured__more`}
          href={localizedHref(locale, '/projetos')}
          prefetch={false}
        >
          {t('Featured.More')}
        </Link>
      </div>
    </section>
  )
}

export default FeaturedProjects
