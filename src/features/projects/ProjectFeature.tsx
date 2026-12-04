import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../../components/layout/nav'
import ButtonLink from '../../components/ui/ButtonLink'
import Tag from '../../components/ui/Tag'
import Wireframe from '../../components/wireframe/Wireframe'
import type { Project } from '../../lib/content/projects'

type Props = {
  project: Project
}

const ProjectFeature = ({ project }: Props) => {
  const t = useTranslations('Projects')
  const locale = useLocale()
  const titleId = `project-${project.slug}-title`
  const { visual, highlight } = project
  const wire = (
    <span className="project-card__wire" aria-hidden="true">
      <Wireframe />
    </span>
  )

  return (
    <article className="project-card project-card--featured" aria-labelledby={titleId}>
      {visual.kind === 'none' ? (
        <div className="project-card__media" aria-hidden="true">
          <span className="project-card__caption">{t('DiagramPlaceholder')}</span>
          {wire}
        </div>
      ) : (
        <figure className="project-card__media">
          {visual.kind === 'diagram' ? (
            <span className="project-card__art" role="img" aria-label={visual.alt}></span>
          ) : (
            <Image
              className="project-card__art"
              src={visual.src}
              width={visual.width}
              height={visual.height}
              alt={visual.alt}
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          )}
          <figcaption className="project-card__caption">{visual.caption}</figcaption>
          {wire}
        </figure>
      )}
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
