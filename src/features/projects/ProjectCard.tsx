import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../../components/layout/nav'
import Tag from '../../components/ui/Tag'
import { contactLinks } from '../../lib/content/contactLinks'
import type { Project } from '../../lib/content/projects'

type Props = {
  project: Project
}

const ProjectCard = ({ project }: Props) => {
  const t = useTranslations('Projects')
  const layout = useTranslations('Layout')
  const locale = useLocale()
  const isOpen = project.kind === 'open'
  const body = (
    <>
      <span className="project-card__label">
        {project.year} · {t(`Kinds.${project.kind}`)}
      </span>
      <h2 className="project-card__title">{project.title}</h2>
      <p className="project-card__text">{project.summary}</p>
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
        >
          {body}
          <span className="visually-hidden">{layout('NewTab')}</span>
        </a>
      ) : (
        <Link
          className="project-card"
          href={localizedHref(locale, `/projetos/${project.slug}`)}
          prefetch={false}
          data-cursor="view"
        >
          {body}
        </Link>
      )}
    </li>
  )
}

export default ProjectCard
