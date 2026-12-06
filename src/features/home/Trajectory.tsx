import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import SectionHead, { sectionClassName } from '@/components/section-head/SectionHead'
import { getRoles, type Role } from '@/lib/content/roles'
import { isLocale, routing } from '@/lib/i18n/routing'
import { cn } from '@/lib/utils/cn'
import TrajectoryTrack from './TrajectoryTrack'

const STOPS = 4

const LINE =
  'absolute top-[calc(var(--dot)/2)] bottom-0 left-[calc(var(--dot)/2-var(--bw)/2)] w-(--bw) origin-top tablet:max-laptop:hidden laptop:top-[calc(var(--dot)/2-var(--bw)/2)] laptop:right-0 laptop:bottom-auto laptop:left-[calc(var(--dot)/2)] laptop:h-(--bw) laptop:w-auto laptop:origin-left'

const FILL = cn(
  LINE,
  'bg-[linear-gradient(180deg,var(--accent)_0%,var(--accent-clear)_75%)] laptop:bg-[linear-gradient(90deg,var(--accent)_0%,var(--accent-clear)_75%)]',
  'motion-on:group-data-[state=armed]/track:[transform:scaleY(0)] motion-on:laptop:group-data-[state=armed]/track:[transform:scaleX(0)]',
  'motion-on:group-data-[state=shown]/track:animate-trajectory-fill-y motion-on:laptop:group-data-[state=shown]/track:animate-trajectory-fill-x',
  'js:motion-on:group-data-[state=pending]/track:animate-trajectory-failsafe js:motion-on:group-data-[state=pending]/track:[transform:scaleY(0)] js:motion-on:laptop:group-data-[state=pending]/track:[transform:scaleX(0)]',
)

const STOP =
  'relative flex flex-col gap-2 pb-5 pl-[calc(var(--dot)+var(--spacing-3))] last:pb-0 last:after:absolute last:after:top-(--dot) last:after:bottom-0 last:after:left-0 last:after:w-(--dot) last:after:bg-bg last:after:content-[""] tablet:max-laptop:pb-0 laptop:p-0 laptop:pt-[calc(var(--dot)+var(--spacing-3))] laptop:last:after:top-0 laptop:last:after:right-0 laptop:last:after:bottom-auto laptop:last:after:left-(--dot) laptop:last:after:h-(--dot) laptop:last:after:w-auto'

const DOT =
  'absolute top-0 left-0 z-1 box-border size-(--dot) rounded-full border-bw border-solid border-border bg-bg'

const Trajectory = ({ roles: given }: { roles?: readonly Role[] }) => {
  const t = useTranslations('Home')
  const raw = useLocale()
  const locale = isLocale(raw) ? raw : routing.defaultLocale
  const roles = (given ?? getRoles(locale)).slice(0, STOPS)

  return (
    <section className={sectionClassName} aria-labelledby="trajectory-title">
      <div className="page-container">
        <SectionHead
          id="trajectory-title"
          title={t('Trajectory.Title')}
          eyebrow={t('Trajectory.Eyebrow')}
          jp="経歴"
          href={localizedHref(locale, '/experiencia')}
          linkLabel={t('Trajectory.All')}
        />
        <TrajectoryTrack stops={roles.length}>
          <span className={cn(LINE, 'bg-divider')} aria-hidden="true" />
          <span className={FILL} aria-hidden="true" />
          <ol className="relative m-0 grid list-none grid-cols-[minmax(0,1fr)] p-0 tablet:max-laptop:grid-cols-[repeat(2,minmax(0,1fr))] tablet:max-laptop:gap-x-4 tablet:max-laptop:gap-y-5 laptop:grid-cols-[repeat(var(--stops),minmax(0,1fr))] laptop:gap-x-4">
            {roles.map((role) => (
              <li key={role.slug} className={STOP}>
                <span
                  className={cn(
                    DOT,
                    role.current &&
                      'border-accent bg-accent shadow-[0_0_0_4px_var(--bg),0_0_0_6px_var(--accent)]',
                  )}
                  aria-hidden="true"
                />
                <span
                  className={cn(
                    'font-mono text-label leading-(--dot) font-bold text-text-2 laptop:leading-body-l',
                    role.current && 'text-accent-text',
                  )}
                >
                  {role.start} — {role.current ? t('Trajectory.Now') : role.end}
                </span>
                <span className="font-display text-[1.875rem] leading-none font-bold tracking-display-l text-text uppercase">
                  {role.company}
                </span>
                <span className="font-mono text-label text-text-2">{role.shortTitle}</span>
              </li>
            ))}
          </ol>
        </TrajectoryTrack>
      </div>
    </section>
  )
}

export default Trajectory
