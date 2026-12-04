import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../../components/layout/nav'
import { contactLinks } from '../../lib/content/contactLinks'
import type { Project } from '../../lib/content/projects'

type Props = {
  project: Project
}

const ProjectRow = ({ project }: Props) => {
  const t = useTranslations('Projects')
  const layout = useTranslations('Layout')
  const locale = useLocale()
  const body = (
    <>
      <span className="project-row__meta">
        <span className="project-row__year">{project.year}</span>
        <span className="project-row__sep" aria-hidden="true">
          {' · '}
        </span>
        <span className="project-row__kind">{t(`Kinds.${project.kind}`)}</span>
      </span>
      <h2 className="project-row__title">{project.title}</h2>
      <span className="project-row__tags">{project.tags.join(' · ')}</span>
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
        >
          {body}
          <span className="visually-hidden">{layout('NewTab')}</span>
        </a>
      ) : (
        <Link
          className="project-row"
          href={localizedHref(locale, `/projetos/${project.slug}`)}
          prefetch={false}
        >
          {body}
        </Link>
      )}
    </li>
  )
}

export default ProjectRow
