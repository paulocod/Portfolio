import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import ButtonLink from '@/components/ui/ButtonLink'
import Tag from '@/components/ui/Tag'
import Wireframe from '@/components/wireframe/Wireframe'
import type { Project } from '@/lib/content/projects'
import { cn } from '@/lib/utils/cn'
import { CARD } from './styles'

const MEDIA =
  'relative m-0 grid min-h-[380px] place-items-center overflow-hidden border-b-bw border-solid border-divider bg-elevated tablet:border-r-bw tablet:border-b-0'

const ART = 'absolute inset-0 size-full object-cover'

const CAPTION = 'relative p-3 text-center font-mono text-label tracking-label text-text-2 uppercase'

const WIRE =
  'absolute top-3 right-3 box-border grid size-[44px] place-items-center border-bw border-solid border-divider bg-bg'

const WIRE_ICON = 'size-[28px] group-hover/card:text-accent'

type Props = {
  project: Project
}

const ProjectFeature = ({ project }: Props) => {
  const t = useTranslations('Projects')
  const locale = useLocale()
  const titleId = `project-${project.slug}-title`
  const { visual, highlight } = project
  const wire = (
    <span className={WIRE} aria-hidden="true">
      <Wireframe className={WIRE_ICON} />
    </span>
  )

  return (
    <article
      className={cn(
        CARD,
        'group/card grid grid-cols-[minmax(0,1fr)] p-0 tablet:grid-cols-[repeat(2,minmax(0,1fr))] tablet:gap-x-4',
      )}
      data-wireframe-card
      aria-labelledby={titleId}
    >
      {visual.kind === 'none' ? (
        <div className={MEDIA} aria-hidden="true">
          <span className={CAPTION}>{t('DiagramPlaceholder')}</span>
          {wire}
        </div>
      ) : (
        <figure className={MEDIA}>
          {visual.kind === 'diagram' ? (
            <span className={ART} role="img" aria-label={visual.alt}></span>
          ) : (
            <Image
              className={ART}
              src={visual.src}
              width={visual.width}
              height={visual.height}
              alt={visual.alt}
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          )}
          <figcaption className={CAPTION}>{visual.caption}</figcaption>
          {wire}
        </figure>
      )}
      <div className="flex flex-col gap-3 p-5 tablet:border-l-bw tablet:border-solid tablet:border-transparent tablet:p-4">
        <p className="m-0 font-mono text-label text-accent-text uppercase">
          {t('Featured')} · {project.year}
        </p>
        <h2
          id={titleId}
          className="m-0 font-display text-[1.75rem] leading-none font-bold tracking-[-0.04em] uppercase tablet:text-[2.25rem] laptop:text-[3.25rem] laptop:leading-[0.95]"
        >
          {project.title}
        </h2>
        <p className="m-0 font-body text-body leading-[1.5] text-text-2 [&>span]:block">
          <span>{highlight.context}</span> <span>{highlight.decision}</span>{' '}
          <span>{highlight.result}</span>
        </p>
        <span className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </span>
        <ButtonLink
          className="self-start"
          href={localizedHref(locale, `/projetos/${project.slug}`)}
          aria-describedby={titleId}
        >
          {t('ReadCase')} <span aria-hidden="true">→</span>
        </ButtonLink>
      </div>
    </article>
  )
}

export default ProjectFeature
