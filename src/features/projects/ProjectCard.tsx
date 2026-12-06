import { useTranslations } from 'next-intl'
import Tag from '@/components/ui/Tag'
import type { Project } from '@/lib/content/projects'
import ProjectLinks from './ProjectLinks'
import { CARD } from './styles'

type Props = {
  project: Project
}

const ProjectCard = ({ project }: Props) => {
  const t = useTranslations('Projects')
  const titleId = `project-card-${project.slug}-title`

  return (
    <li className="flex">
      <div className={CARD}>
        <span className="m-0 font-mono text-label text-accent-text uppercase">
          {project.year} · {t(`Kinds.${project.kind}`)}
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
        <ProjectLinks project={project} describedBy={titleId} className="mt-auto" />
      </div>
    </li>
  )
}

export default ProjectCard
