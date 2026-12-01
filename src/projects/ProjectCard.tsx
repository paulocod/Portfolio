import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import Tag from '../ui/Tag'
import { OPEN_SOURCE_URL, type ProjectEntry } from './projects'
import Wireframe from './Wireframe'

export type ProjectCardVariant = 'card' | 'featured' | 'row'

type Props = {
  project: ProjectEntry
  position: number
  variant?: ProjectCardVariant
}

const ProjectCard = ({ project, position, variant = 'card' }: Props) => {
  const t = useTranslations('Projects')
  const layout = useTranslations('Layout')
  const locale = useLocale()
  const base = `Items.${project.slug}`
  const titleId = `project-${project.slug}-title`
  const textId = `project-${project.slug}-text`
  const ctaId = `project-${project.slug}-cta`
  const number = String(position).padStart(2, '0')
  const tags = t.raw(`${base}.tags`) as string[]
  const variantClass = variant === 'card' ? '' : ` project-card--${variant}`
  const body = (
    <>
      <span className="project-card__top">
        <span className="project-card__code">
          [{number}] · {t('Code')}
        </span>
        {project.kind === 'open' ? (
          <span className="project-card__badge">{t('OpenSource')}</span>
        ) : (
          variant === 'card' && <Wireframe />
        )}
      </span>
      {variant === 'featured' && (
        <span className="project-card__media" aria-hidden="true">
          <Wireframe />
        </span>
      )}
      <h2 id={titleId} className="project-card__title">
        {t(`${base}.title`)}
      </h2>
      <p id={textId} className="project-card__text">
        {t(`${base}.text`)}
      </p>
      <span className="project-card__tags">
        {tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </span>
    </>
  )

  if (project.kind === 'open') {
    return (
      <li className="projects__item">
        <a
          className={`project-card project-card--open${variantClass}`}
          href={OPEN_SOURCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="view"
          aria-labelledby={`${titleId} ${ctaId}`}
          aria-describedby={textId}
        >
          {body}
          <span id={ctaId} className="project-card__cta">
            {t('ViewCode')} <span aria-hidden="true">↗</span>
            <span className="visually-hidden"> {layout('NewTab')}</span>
          </span>
        </a>
      </li>
    )
  }

  return (
    <li className="projects__item">
      <Link
        className={`project-card${variantClass}`}
        href={localizedHref(locale, `/projetos/${project.slug}`)}
        prefetch={false}
        data-cursor="view"
        aria-labelledby={`${titleId} ${ctaId}`}
        aria-describedby={textId}
      >
        {body}
        <span id={ctaId} className="project-card__cta">
          {t('ReadCase')} <span aria-hidden="true">→</span>
        </span>
      </Link>
    </li>
  )
}

export default ProjectCard
