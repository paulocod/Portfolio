import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { contactLinks } from '../content/contactLinks'
import type { Project } from '../content/projects'
import { localizedHref } from '../layout/nav'
import Tag from '../ui/Tag'

type Props = {
  project: Project
}

const ProjectCard = ({ project }: Props) => {
  const t = useTranslations('Projects')
  const layout = useTranslations('Layout')
  const locale = useLocale()
  const titleId = `project-${project.slug}-title`
  const textId = `project-${project.slug}-text`
  const newTabId = `project-${project.slug}-newtab`
  const isOpen = project.kind === 'open'
  const body = (
    <>
      <span className="project-card__label">
        {project.year} · {t(`Kinds.${project.kind}`)}
      </span>
      <h2 id={titleId} className="project-card__title">
        {project.title}
      </h2>
      <p id={textId} className="project-card__text">
        {project.summary}
      </p>
      <span className="project-card__tags">
        {project.tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </span>
    </>
  )

  return (
    <li className="projects__item">
      {isOpen ? (
        <a
          className="project-card project-card--open"
          href={project.repository ?? contactLinks.github}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="view"
          aria-labelledby={`${titleId} ${newTabId}`}
          aria-describedby={textId}
        >
          {body}
          <span id={newTabId} className="visually-hidden">
            {layout('NewTab')}
          </span>
        </a>
      ) : (
        <Link
          className="project-card"
          href={localizedHref(locale, `/projetos/${project.slug}`)}
          prefetch={false}
          data-cursor="view"
          aria-labelledby={titleId}
          aria-describedby={textId}
        >
          {body}
        </Link>
      )}
    </li>
  )
}

export default ProjectCard
