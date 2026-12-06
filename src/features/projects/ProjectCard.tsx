import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import { focusRing } from '@/components/ui/styles'
import Tag from '@/components/ui/Tag'
import { contactLinks } from '@/lib/content/contactLinks'
import type { Project } from '@/lib/content/projects'
import { cn } from '@/lib/utils/cn'
import { CARD } from './styles'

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
      <span className="m-0 font-mono text-label text-accent-text uppercase">
        {project.year} · {t(`Kinds.${project.kind}`)}
      </span>
      <h2 className="m-0 font-display text-[1.75rem] leading-none font-bold tracking-display-l uppercase tablet:text-[2.25rem]">
        {project.title}
      </h2>
      <p className="m-0 font-body text-body leading-body-l text-text-2">{project.summary}</p>
      <span className="flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </span>
    </>
  )

  return (
    <li className="flex">
      {isOpen ? (
        <a
          className={cn(CARD, 'border-dashed border-border shadow-none', focusRing)}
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
          className={`${CARD} motion-on:hover:-translate-1 hover:shadow-3 ${focusRing}`}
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
