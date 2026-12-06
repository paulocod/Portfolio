import { useTranslations } from 'next-intl'
import Button, { buttonClassName } from '@/components/ui/Button'
import { umamiEvent } from '@/lib/analytics/umami'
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
    {
      href: project.repository,
      label: t('Links.Repository'),
      variant: 'secondary',
      tipo: 'repositorio',
    },
    { href: project.url, label: t('Links.Site'), variant: 'primary', tipo: 'site' },
  ] as const
  return (
    <span className={cn('flex flex-wrap gap-2', className)} data-project-links>
      {entries.map(({ href, label, variant, tipo }) =>
        href ? (
          <a
            key={label}
            className={cn(
              buttonClassName(variant, 'sm'),
              variant === 'primary' && 'border-bw border-solid border-transparent',
            )}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-describedby={describedBy}
            data-cursor="view"
            {...umamiEvent('project-link', { tipo })}
          >
            {label} <span aria-hidden="true">↗</span>
            <span className="visually-hidden"> {layout('NewTab')}</span>
          </a>
        ) : (
          <Button key={label} variant={variant} size="sm" disabled aria-describedby={describedBy}>
            {label}{' '}
            <span aria-hidden="true" className="invisible">
              ↗
            </span>
          </Button>
        ),
      )}
    </span>
  )
}

export default ProjectLinks
