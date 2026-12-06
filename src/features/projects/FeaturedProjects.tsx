import Image from 'next/image'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import SectionHead, { sectionClassName } from '@/components/section-head/SectionHead'
import { buttonClassName } from '@/components/ui/Button'
import ButtonLink from '@/components/ui/ButtonLink'
import { focusRing } from '@/components/ui/styles'
import Tag from '@/components/ui/Tag'
import Wireframe from '@/components/wireframe/Wireframe'
import { getFeaturedProjects, type Project } from '@/lib/content/projects'
import { isLocale, routing } from '@/lib/i18n/routing'
import { cn } from '@/lib/utils/cn'

const MAIN_TITLE = 'featured-main-title'

const WIRE = cn(
  'absolute top-3 right-3 box-border grid size-[44px] place-items-center border-bw border-solid border-divider bg-bg',
  'transition-[transform,border-color] duration-160 ease-out motion-reduce:transition-none',
  '[&_.wireframe]:size-[28px] [&_.wireframe]:transition-[color] [&_.wireframe]:duration-160 [&_.wireframe]:ease-out motion-reduce:[&_.wireframe]:transition-none',
  'group-hover/card:border-accent group-hover/card:[&_.wireframe]:text-accent group-focus-within/card:border-accent group-focus-within/card:[&_.wireframe]:text-accent',
  'motion-on:group-hover/card:[transform:translate(-2px,-2px)] motion-on:group-focus-within/card:[transform:translate(-2px,-2px)]',
)

const CAPTION = 'relative font-mono text-label tracking-label text-text-2 uppercase'

const MEDIA =
  'relative m-0 grid min-h-[200px] place-items-center overflow-hidden border-b-bw border-solid border-divider bg-elevated laptop:min-h-[380px] laptop:border-r-bw laptop:border-b-0'

const ROW = `group/row grid grid-cols-[minmax(0,1fr)_44px] items-center gap-x-3 gap-y-1 border-t-bw border-solid border-divider py-3 text-text no-underline laptop:min-h-[88px] laptop:grid-cols-[96px_minmax(0,1fr)_260px_52px] laptop:gap-x-4 laptop:py-0 ${focusRing}`

const Media = ({ project, placeholder }: { project: Project; placeholder: string }) => {
  const { visual } = project
  const wire = (
    <span className={WIRE} aria-hidden="true">
      <Wireframe />
    </span>
  )
  if (visual.kind === 'screenshot')
    return (
      <figure className={MEDIA}>
        <Image
          className="absolute inset-0 size-full object-cover"
          src={visual.src}
          width={visual.width}
          height={visual.height}
          alt={visual.alt}
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
        <figcaption className={CAPTION}>{visual.caption}</figcaption>
        {wire}
      </figure>
    )
  return (
    <div
      className={MEDIA}
      {...(visual.kind === 'diagram' ? { role: 'img', 'aria-label': visual.alt } : {})}
    >
      <span className={CAPTION} aria-hidden="true">
        {placeholder}
      </span>
      {wire}
    </div>
  )
}

const FeaturedProjects = ({ projects }: { projects?: readonly Project[] }) => {
  const t = useTranslations('Home')
  const project = useTranslations('Projects')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  const [main, ...rest] = (projects ?? getFeaturedProjects(locale)).filter(
    (item) => item.featured && item.kind === 'case',
  )
  const href = (slug: string) => localizedHref(locale, `/projetos/${slug}`)

  return (
    <section className={sectionClassName} aria-labelledby="featured-title">
      <div className="page-container">
        <SectionHead
          id="featured-title"
          title={t('Featured.Title')}
          eyebrow={t('Featured.Eyebrow')}
          jp="作品"
          href={localizedHref(locale, '/projetos')}
          linkLabel={t('Featured.All')}
        />
        {main ? (
          <>
            <article
              className="group/card grid grid-cols-[minmax(0,1fr)] border-bw border-solid border-divider bg-surface text-text shadow-2 laptop:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
              aria-labelledby={MAIN_TITLE}
            >
              <Media project={main} placeholder={t('Featured.Diagram')} />
              <div className="flex flex-col gap-3 p-4 laptop:p-5">
                <p className="m-0 font-mono text-label tracking-label text-accent-text uppercase">
                  {main.year} · {project('Kinds.case')}
                </p>
                <h3
                  id={MAIN_TITLE}
                  className="m-0 font-display text-h2 leading-[0.95] font-bold tracking-[-0.04em] uppercase laptop:text-[3.25rem]"
                >
                  {main.title}
                </h3>
                <dl className="m-0 flex flex-col gap-3">
                  {(
                    [
                      ['Context', main.highlight.context],
                      ['Decision', main.highlight.decision],
                      ['Result', main.highlight.result],
                    ] as const
                  ).map(([key, value]) => (
                    <div
                      key={key}
                      className="grid grid-cols-[96px_minmax(0,1fr)] items-baseline gap-3"
                    >
                      <dt className="font-mono text-caption tracking-label text-text-2 uppercase">
                        {t(`Featured.${key}`)}
                      </dt>
                      <dd className="m-0 text-[0.9375rem] leading-[1.5]">{value}</dd>
                    </div>
                  ))}
                </dl>
                <span className="flex flex-wrap gap-2">
                  {main.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </span>
                <ButtonLink
                  className="min-h-[52px] self-stretch laptop:self-start"
                  href={href(main.slug)}
                >
                  {project('ReadCase')} <span aria-hidden="true">→</span>
                </ButtonLink>
              </div>
            </article>
            <ul className="m-0 mt-4 list-none border-b-bw border-solid border-divider p-0 laptop:mt-0">
              {rest.slice(0, 2).map((item) => (
                <li key={item.slug}>
                  <Link className={ROW} href={href(item.slug)} prefetch={false}>
                    <span className="col-start-1 row-start-1 font-mono text-label tracking-label text-text-2 uppercase">
                      {item.year}
                    </span>
                    <span className="col-start-1 row-start-2 font-display text-h3 leading-none font-bold tracking-[-0.04em] uppercase laptop:col-start-2 laptop:row-start-1 laptop:text-[2.25rem]">
                      {item.title}
                    </span>
                    <span className="hidden text-right font-mono text-label tracking-label text-text-2 uppercase laptop:col-start-3 laptop:row-start-1 laptop:block">
                      {item.tags.join(' · ')}
                    </span>
                    <span
                      className="col-start-2 row-span-2 row-start-1 box-border grid size-[44px] place-items-center rounded-full border-bw border-solid border-divider transition-[background-color,color] duration-160 ease-out motion-reduce:transition-none group-hover/row:border-accent group-hover/row:bg-accent group-hover/row:text-on-accent laptop:col-start-4 laptop:row-span-1"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <Link
          className={`${buttonClassName('secondary')} mt-4 w-full laptop:hidden`}
          href={localizedHref(locale, '/projetos')}
          prefetch={false}
        >
          {t('Featured.More')}
        </Link>
      </div>
    </section>
  )
}

export default FeaturedProjects
