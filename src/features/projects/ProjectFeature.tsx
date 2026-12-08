import { useTranslations } from 'next-intl'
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

const ProjectFeature = ({ project, stats }: Props) => {
  const t = useTranslations('Projects')
  const titleId = `project-${project.slug}-title`

  return (
    <article
      className={cn(
        CARD,
        'group/card grid grid-cols-[minmax(0,1fr)] gap-0 p-0 tablet:grid-cols-[repeat(2,minmax(0,1fr))]',
      )}
      data-wireframe-card
      aria-labelledby={titleId}
    >
      <ProjectMedia
        image={project.image}
        theme={project.theme}
        className="min-h-[200px] tablet:min-h-[320px] tablet:border-r-bw tablet:border-b-0"
        sizes="(min-width: 768px) 50vw, 100vw"
      />
      <div className="flex flex-col gap-4 p-5 tablet:p-6">
        <p className="m-0 font-mono text-label text-accent-text uppercase">
          {t('Featured')} · {project.year}
        </p>
        <h2
          id={titleId}
          className="m-0 font-display text-[1.75rem] leading-none font-bold tracking-display-l uppercase tablet:text-[2.25rem] laptop:text-[3.25rem] laptop:leading-h1"
        >
          {project.title}
        </h2>
        <p className="m-0 max-w-[48rem] font-body text-body leading-body-l text-text-2">
          {project.summary}
        </p>
        <span className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </span>
        <RepoStatsLine stats={stats} />
        <ProjectLinks project={project} describedBy={titleId} className="self-start" />
      </div>
    </article>
  )
}

export default ProjectFeature
