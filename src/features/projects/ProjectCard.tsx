import Tag from '@/components/ui/Tag'
import type { RepoStats } from '@/lib/content/githubStats'
import type { Project } from '@/lib/content/projects'
import ProjectLinks from './ProjectLinks'
import RepoStatsLine from './RepoStatsLine'
import { CARD } from './styles'

type Props = {
  project: Project
  stats?: RepoStats
}

const ProjectCard = ({ project, stats }: Props) => {
  const titleId = `project-card-${project.slug}-title`

  return (
    <li className="flex">
      <div className={CARD}>
        <span className="m-0 font-mono text-label text-accent-text uppercase">{project.year}</span>
        <h2
          id={titleId}
          className="m-0 font-display text-[1.75rem] leading-none font-bold tracking-display-l uppercase tablet:text-[2.25rem]"
        >
          {project.title}
        </h2>
        <p className="m-0 font-body text-body leading-body-l text-text-2">{project.summary}</p>
        <span className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </span>
        <RepoStatsLine stats={stats} />
        <ProjectLinks project={project} describedBy={titleId} className="mt-auto" />
      </div>
    </li>
  )
}

export default ProjectCard
