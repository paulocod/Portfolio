import { useTranslations } from 'next-intl'
import { buttonClassName } from '@/components/ui/Button'
import type { Project } from '@/lib/content/projects'
import { cn } from '@/lib/utils/cn'

type Props = {
  project: Pick<Project, 'repository' | 'url'>
  describedBy: string
  className?: string
}

const ProjectLinks = ({ project, describedBy, className }: Props) => {
  const t = useTranslations('Projects')
  const layout = useTranslations('Layout')
  const entries = [
    { href: project.repository, label: t('Links.Repository'), variant: 'secondary' },
    { href: project.url, label: t('Links.Site'), variant: 'primary' },
  ] as const
  const links = entries.filter((entry) => entry.href)

  if (links.length === 0) return null

  return (
    <span className={cn('flex flex-wrap gap-3', className)}>
      {links.map(({ href, label, variant }) => (
        <a
          key={label}
          className={buttonClassName(variant)}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-describedby={describedBy}
          data-cursor="view"
        >
          {label} <span aria-hidden="true">↗</span>
          <span className="visually-hidden"> {layout('NewTab')}</span>
        </a>
      ))}
    </span>
  )
}

export default ProjectLinks
