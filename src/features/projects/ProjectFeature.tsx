import { useTranslations } from 'next-intl'
import Tag from '@/components/ui/Tag'
import type { Project } from '@/lib/content/projects'
import { cn } from '@/lib/utils/cn'
import ProjectLinks from './ProjectLinks'
import { CARD } from './styles'

type Props = {
  project: Project
}

const ProjectFeature = ({ project }: Props) => {
  const t = useTranslations('Projects')
  const titleId = `project-${project.slug}-title`

  return (
    <article className={cn(CARD, 'gap-4 p-5 tablet:p-6')} aria-labelledby={titleId}>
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
      <ProjectLinks project={project} describedBy={titleId} className="self-start" />
    </article>
  )
}

export default ProjectFeature
