import { useTranslations } from 'next-intl'
import type { Project } from '@/lib/content/projects'
import ProjectLinks from './ProjectLinks'

const ROW =
  'grid grid-cols-[minmax(0,1fr)] items-center gap-x-3 gap-y-2 border-t-bw border-solid border-divider py-3 text-text laptop:min-h-[96px] laptop:grid-cols-[100px_minmax(0,1fr)_260px_120px_auto] laptop:gap-x-4 laptop:py-0'

type Props = {
  project: Project
}

const ProjectRow = ({ project }: Props) => {
  const t = useTranslations('Projects')
  const titleId = `project-row-${project.slug}-title`

  return (
    <li className={ROW}>
      <span className="col-start-1 row-start-1 font-mono text-label tracking-label text-text-2 uppercase laptop:contents">
        <span className="laptop:col-start-1 laptop:row-start-1">{project.year}</span>
        <span className="laptop:hidden" aria-hidden="true">
          {' · '}
        </span>
        <span className="laptop:col-start-4 laptop:row-start-1 laptop:text-right">
          {t(`Kinds.${project.kind}`)}
        </span>
      </span>
      <h2
        id={titleId}
        className="col-start-1 row-start-2 m-0 font-display text-h2 leading-none font-bold tracking-display-l uppercase laptop:col-start-2 laptop:row-start-1"
      >
        {project.title}
      </h2>
      <span className="col-start-1 row-start-3 font-mono text-label tracking-label text-text-2 uppercase laptop:col-start-3 laptop:row-start-1">
        {project.tags.join(' · ')}
      </span>
      <ProjectLinks
        project={project}
        describedBy={titleId}
        className="col-start-1 row-start-4 laptop:col-start-5 laptop:row-start-1 laptop:justify-end"
      />
    </li>
  )
}

export default ProjectRow
