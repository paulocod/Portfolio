import Tag from '@/components/ui/Tag'
import type { RepoStats } from '@/lib/content/githubStats'
import type { Project } from '@/lib/content/projects'
import { cn } from '@/lib/utils/cn'
import ProjectLinks from './ProjectLinks'
import ProjectMedia from './ProjectMedia'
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
      <div className={cn(CARD, 'group/card gap-0 p-0')} data-wireframe-card>
        <ProjectMedia
          image={project.image}
          theme={project.theme}
          className="aspect-[2/1]"
          sizes="(min-width: 1024px) 33vw, 100vw"
        />
        <div className="flex flex-1 flex-col gap-3 p-4">
          <span className="m-0 font-mono text-label text-accent-text uppercase">
            {project.year}
          </span>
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
      </div>
    </li>
  )
}

export default ProjectCard
