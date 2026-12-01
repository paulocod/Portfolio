import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import type { Project } from '../content/projects'
import { localizedHref } from '../layout/nav'
import ButtonLink from '../ui/ButtonLink'
import Tag from '../ui/Tag'
import Wireframe from './Wireframe'

type Props = {
  project: Project
}

const ProjectFeature = ({ project }: Props) => {
  const t = useTranslations('Projects')
  const locale = useLocale()
  const titleId = `project-${project.slug}-title`
  const { visual, highlight } = project

  return (
    <article className="project-card project-card--featured" aria-labelledby={titleId}>
      <figure className="project-card__media">
        {visual.kind === 'diagram' && (
          <span className="project-card__art" role="img" aria-label={visual.alt}></span>
        )}
        {visual.kind === 'screenshot' && (
          <Image
            className="project-card__art"
            src={visual.src}
            width={visual.width}
            height={visual.height}
            alt={visual.alt}
            sizes="(min-width: 1024px) 55vw, 100vw"
          />
        )}
        {visual.kind !== 'none' && (
          <figcaption className="project-card__caption">{visual.caption}</figcaption>
        )}
        <span className="project-card__wire" aria-hidden="true">
          <Wireframe />
        </span>
      </figure>
      <div className="project-card__body">
        <p className="project-card__label">
          {t('Featured')} · {project.year}
        </p>
        <h2 id={titleId} className="project-card__title">
          {project.title}
        </h2>
        <p className="project-card__highlight">
          <span>{highlight.context}</span> <span>{highlight.decision}</span>{' '}
          <span>{highlight.result}</span>
        </p>
        <span className="project-card__tags">
          {project.tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </span>
        <ButtonLink
          className="project-card__cta"
          href={localizedHref(locale, `/projetos/${project.slug}`)}
          aria-describedby={titleId}
        >
          {t('ReadCase')} <span aria-hidden="true">→</span>
        </ButtonLink>
      </div>
    </article>
  )
}

export default ProjectFeature
