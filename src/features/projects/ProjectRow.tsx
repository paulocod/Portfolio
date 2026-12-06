import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import { focusRing } from '@/components/ui/styles'
import { contactLinks } from '@/lib/content/contactLinks'
import type { Project } from '@/lib/content/projects'

const ROW = `group/row grid grid-cols-[minmax(0,1fr)_40px] items-center gap-x-3 gap-y-2 border-t-bw border-solid border-divider py-3 text-text no-underline transition-[background-color,color] duration-160 ease-out motion-off:transition-none hover:bg-elevated hover:shadow-[0_0_0_100vmax_var(--elevated)] hover:[clip-path:inset(0_-100vmax)] laptop:min-h-[96px] laptop:grid-cols-[100px_minmax(0,1fr)_260px_120px_44px] laptop:gap-x-4 laptop:py-0 ${focusRing}`

type Props = {
  project: Project
}

const ProjectRow = ({ project }: Props) => {
  const t = useTranslations('Projects')
  const layout = useTranslations('Layout')
  const locale = useLocale()
  const body = (
    <>
      <span className="col-start-1 row-start-1 font-mono text-label tracking-label text-text-2 uppercase laptop:contents">
        <span className="laptop:col-start-1 laptop:row-start-1">{project.year}</span>
        <span className="laptop:hidden" aria-hidden="true">
          {' · '}
        </span>
        <span className="laptop:col-start-4 laptop:row-start-1 laptop:text-right">
          {t(`Kinds.${project.kind}`)}
        </span>
      </span>
      <h2 className="col-start-1 row-start-2 m-0 font-display text-h2 leading-none font-bold tracking-[-0.04em] uppercase laptop:col-start-2 laptop:row-start-1">
        {project.title}
      </h2>
      <span className="col-start-1 row-start-3 font-mono text-label tracking-label text-text-2 uppercase laptop:col-start-3 laptop:row-start-1">
        {project.tags.join(' · ')}
      </span>
      <span
        className="col-start-2 row-start-2 box-border grid size-[40px] place-items-center rounded-full border-bw border-solid border-divider transition-[background-color,border-color,color] duration-160 ease-out group-hover/row:border-accent group-hover/row:bg-accent group-hover/row:text-on-accent group-focus-visible/row:border-accent group-focus-visible/row:bg-accent group-focus-visible/row:text-on-accent motion-off:transition-none laptop:col-start-5 laptop:row-start-1 laptop:size-[44px]"
        aria-hidden="true"
      >
        ↗
      </span>
    </>
  )

  return (
    <li>
      {project.kind === 'open' ? (
        <a
          className={ROW}
          href={project.repository ?? contactLinks.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          {body}
          <span className="visually-hidden">{layout('NewTab')}</span>
        </a>
      ) : (
        <Link
          className={ROW}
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
