import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../../components/layout/nav'
import Tag from '../../components/ui/Tag'
import {
  getAdjacentProjects,
  getProject,
  PROJECT_SECTIONS,
  type ProjectVisual,
} from '../../lib/content/projects'
import { isLocale, routing } from '../../lib/i18n/routing'
import CaseNav from './CaseNav'
import './case.css'

const number = (index: number) => String(index + 1).padStart(2, '0')

const CaseFigure = ({ visual }: { visual: ProjectVisual }) => {
  if (visual.kind === 'none') return null
  return (
    <figure className="case-figure">
      {visual.kind === 'diagram' ? (
        <div className="case-figure__frame" role="img" aria-label={visual.alt}>
          <span className="case-figure__placeholder" aria-hidden="true">
            {visual.alt}
          </span>
        </div>
      ) : (
        <div className="case-figure__frame case-figure__frame--image">
          <Image
            className="case-figure__image"
            src={visual.src}
            width={visual.width}
            height={visual.height}
            alt={visual.alt}
            sizes="(min-width: 1024px) 1000px, 100vw"
          />
        </div>
      )}
      <figcaption className="case-figure__caption">{visual.caption}</figcaption>
    </figure>
  )
}

const CasePage = ({ slug }: { slug: string }) => {
  const t = useTranslations('Case')
  const current = useLocale()
  const locale = isLocale(current) ? current : routing.defaultLocale
  const project = getProject(locale, slug)
  const adjacent = getAdjacentProjects(locale, slug)
  if (!project || !adjacent) notFound()
  const { previous, next } = adjacent
  const navItems = PROJECT_SECTIONS.map((section) => ({
    id: section,
    label: t(`Sections.${section}`),
  }))
  const facts = [
    { key: 'Role', value: project.role },
    { key: 'Period', value: project.period },
    { key: 'Stack', value: project.stack.map((item) => item.name).join(' · ') },
    { key: 'Outcome', value: project.outcome },
  ] as const

  return (
    <div className="case">
      <div className="page-container case__layout">
        <aside className="case__aside">
          <Link className="case__back" href={localizedHref(locale, '/projetos')} prefetch={false}>
            <span aria-hidden="true">←</span> {t('Back')}
          </Link>
          <CaseNav items={navItems} title={t('NavTitle')} />
          <ul className="case__tags" aria-label={t('TagsLabel')}>
            {project.tags.map((tag) => (
              <li key={tag}>
                <Tag>{tag}</Tag>
              </li>
            ))}
          </ul>
        </aside>
        <article className="case__main">
          <div className="case__intro">
            <h1 className="case__title">{project.title}</h1>
            <p className="case__summary">{project.summary}</p>
          </div>
          <dl className="case-facts">
            {facts.map((fact) => (
              <div key={fact.key} className="case-facts__item">
                <dt className="case-facts__label">{t(`Facts.${fact.key}`)}</dt>
                <dd className="case-facts__value">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <CaseFigure visual={project.visual} />
          <div className="case__sections">
            {PROJECT_SECTIONS.map((section, index) => (
              <section
                key={section}
                id={section}
                className="case-section"
                aria-labelledby={`${section}-title`}
              >
                <h2 id={`${section}-title`} className="case-section__title">
                  <span className="case-section__number">{number(index)}</span>{' '}
                  {t(`Sections.${section}`)}
                </h2>
                {project.sections[section].map((paragraph) => (
                  <p key={paragraph} className="case-section__text">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
          <nav className="case-pager" aria-label={t('Pager.Label')}>
            <Link
              className="case-pager__link case-pager__link--previous"
              href={localizedHref(locale, `/projetos/${previous.slug}`)}
              prefetch={false}
            >
              <span className="case-pager__label">
                <span aria-hidden="true">←</span>{' '}
                <span className="case-pager__long">{t('Pager.Previous')}</span>
                <span className="case-pager__short">{t('Pager.PreviousShort')}</span>
              </span>
              <span className="case-pager__name">{previous.title}</span>
            </Link>
            <Link
              className="case-pager__link case-pager__link--next"
              href={localizedHref(locale, `/projetos/${next.slug}`)}
              prefetch={false}
            >
              <span className="case-pager__label">
                <span className="case-pager__long">{t('Pager.Next')}</span>
                <span className="case-pager__short">{t('Pager.NextShort')}</span>{' '}
                <span aria-hidden="true">→</span>
              </span>
              <span className="case-pager__name">{next.title}</span>
            </Link>
          </nav>
        </article>
      </div>
    </div>
  )
}

export default CasePage
