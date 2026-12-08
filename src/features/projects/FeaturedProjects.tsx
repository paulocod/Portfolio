import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import { buttonClassName } from '@/components/ui/Button'
import SectionHead, { sectionClassName } from '@/components/ui/SectionHead'
import Tag from '@/components/ui/Tag'
import type { ProjectStats } from '@/lib/content/githubStats'
import { getFeaturedProjects, type Project } from '@/lib/content/projects'
import { isLocale, routing } from '@/lib/i18n/routing'
import ProjectLinks from './ProjectLinks'
import ProjectMedia from './ProjectMedia'
import RepoStatsLine from './RepoStatsLine'

const MAIN_TITLE = 'featured-main-title'

const ROW =
  'grid grid-cols-[minmax(0,1fr)] items-center gap-x-3 gap-y-2 border-t-bw border-solid border-divider py-3 text-text laptop:min-h-[88px] laptop:grid-cols-[80px_minmax(0,1.2fr)_minmax(0,1fr)_auto] laptop:gap-x-4 laptop:py-0'

type Props = { projects?: readonly Project[]; stats?: ProjectStats }

const FeaturedProjects = ({ projects, stats }: Props) => {
  const t = useTranslations('Home')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  const [main, ...rest] = (projects ?? getFeaturedProjects(locale)).filter((item) => item.featured)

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
              className="group/card grid grid-cols-[minmax(0,1fr)] border-bw border-solid border-divider bg-surface text-text shadow-2 laptop:grid-cols-[repeat(2,minmax(0,1fr))]"
              data-wireframe-card
              aria-labelledby={MAIN_TITLE}
            >
              <ProjectMedia
                image={main.image}
                theme={main.theme}
                className="min-h-[200px] laptop:min-h-[320px] laptop:border-r-bw laptop:border-b-0"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
              <div className="flex flex-col gap-3 p-4 laptop:p-5">
                <p className="m-0 font-mono text-label tracking-label text-accent-text uppercase">
                  {main.year}
                </p>
                <h3
                  id={MAIN_TITLE}
                  className="m-0 font-display text-h2 leading-h1 font-bold tracking-display-l uppercase laptop:text-[3.25rem]"
                >
                  {main.title}
                </h3>
                <p className="m-0 max-w-[48rem] font-body text-body leading-body-l text-text-2">
                  {main.summary}
                </p>
                <span className="flex flex-wrap gap-2">
                  {main.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </span>
                <RepoStatsLine stats={main.repository ? stats?.[main.repository] : undefined} />
                <ProjectLinks project={main} describedBy={MAIN_TITLE} className="self-start" />
              </div>
            </article>
            <ul className="m-0 mt-4 list-none border-b-bw border-solid border-divider p-0 laptop:mt-0">
              {rest.slice(0, 2).map((item) => {
                const titleId = `featured-row-${item.slug}-title`
                return (
                  <li key={item.slug} className={ROW}>
                    <span className="font-mono text-label tracking-label text-text-2 uppercase">
                      {item.year}
                    </span>
                    <span
                      id={titleId}
                      className="font-display text-h3 leading-none font-bold tracking-display-l uppercase laptop:text-[2.25rem]"
                    >
                      {item.title}
                    </span>
                    <span className="font-mono text-label tracking-label text-text-2 uppercase">
                      {item.tags.join(' · ')}
                    </span>
                    <ProjectLinks
                      project={item}
                      describedBy={titleId}
                      className="laptop:justify-end"
                    />
                  </li>
                )
              })}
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
