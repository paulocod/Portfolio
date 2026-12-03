import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { contactLinks } from '../content/contactLinks'
import type { Project } from '../content/projects'
import { localizedHref } from '../layout/nav'

type Props = {
  project: Project
}

const ProjectRow = ({ project }: Props) => {
  const t = useTranslations('Projects')
  const layout = useTranslations('Layout')
  const locale = useLocale()
  const titleId = `project-row-${project.slug}-title`
  const newTabId = `project-row-${project.slug}-newtab`
  const metaId = `project-row-${project.slug}-meta`
  const tagsId = `project-row-${project.slug}-tags`
  const describedBy = `${metaId} ${tagsId}`
  const body = (
    <>
      <span id={metaId} className="project-row__meta">
        <span className="project-row__year">{project.year}</span>
        <span className="project-row__sep" aria-hidden="true">
          {' · '}
        </span>
        <span className="project-row__kind">{t(`Kinds.${project.kind}`)}</span>
      </span>
      <h2 id={titleId} className="project-row__title">
        {project.title}
      </h2>
      <span id={tagsId} className="project-row__tags">
        {project.tags.join(' · ')}
      </span>
      <span className="project-row__arrow" aria-hidden="true">
        ↗
      </span>
    </>
  )

  return (
    <li className="projects__row-item">
      {project.kind === 'open' ? (
        <a
          className="project-row"
          href={project.repository ?? contactLinks.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-labelledby={`${titleId} ${newTabId}`}
          aria-describedby={describedBy}
        >
          {body}
          <span id={newTabId} className="visually-hidden">
            {layout('NewTab')}
          </span>
        </a>
      ) : (
        <Link
          className="project-row"
          href={localizedHref(locale, `/projetos/${project.slug}`)}
          prefetch={false}
          aria-labelledby={titleId}
          aria-describedby={describedBy}
        >
          {body}
        </Link>
      )}
    </li>
  )
}

export default ProjectRow
