import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { buttonClassName } from '@/components/ui/Button'
import { dotGrid } from '@/components/ui/styles'
import Tag from '@/components/ui/Tag'
import { getRoles, type Role } from '@/lib/content/roles'
import { isLocale } from '@/lib/i18n/routing'
import MagneticButton from '@/lib/motion/MagneticButton'
import { cn } from '@/lib/utils/cn'
import { getResumePath } from '@/lib/utils/helpers'
import RoleDisclosure from './RoleDisclosure'

const MAGNETIC =
  '[&>.magnetic]:block [&>.magnetic>span]:block laptop:[&>.magnetic]:inline-block laptop:[&>.magnetic>span]:inline-block'

const TIMELINE_VARS =
  '[--when-col:60px] [--rail-col:48px] [--rail-x:82px] [--dot:20px] [--dot-top:26px] [--rail-top:36px] [--rail-bottom:36px] laptop:[--when-col:130px] laptop:[--rail-x:154px] laptop:[--dot:22px] laptop:[--dot-top:36px] laptop:[--rail-top:47px] laptop:[--rail-bottom:48px]'

const RAIL =
  'absolute top-(--rail-top) bottom-(--rail-bottom) left-[calc(var(--rail-x)-1px)] w-(--bw) origin-top'

const LABEL = 'm-0 font-mono text-label font-normal tracking-label text-text uppercase'

const keyed = (items: readonly string[]) => {
  const seen = new Map<string, number>()
  return items.map((text) => {
    const count = (seen.get(text) ?? 0) + 1
    seen.set(text, count)
    return { text, key: `${count}-${text}` }
  })
}

export const RoleItem = ({ role }: { role: Role }) => {
  const t = useTranslations('Experience')

  return (
    <li
      className="group/role relative grid grid-cols-[var(--when-col)_var(--rail-col)_minmax(0,1fr)]"
      data-current={role.current ? '' : undefined}
    >
      <span
        className={cn(
          'absolute top-(--dot-top) left-[calc(var(--rail-x)-var(--dot)/2)] z-1 box-border size-(--dot) rounded-full border-bw border-solid border-divider bg-bg transition-[background-color,transform] duration-200 ease-out group-hover/role:bg-accent motion-off:transition-none motion-on:group-hover/role:scale-[1.15]',
          role.current && 'bg-accent motion-on:animate-experience-pulse',
        )}
        aria-hidden="true"
      />
      <p className="col-start-1 row-start-1 m-0 flex flex-col items-end gap-1 pt-4 text-right whitespace-nowrap laptop:pt-5">
        <span
          className={cn(
            'inline-block font-mono text-[0.9375rem] font-bold text-text-2 transition-[color,transform] duration-200 ease-out group-hover/role:text-accent-text motion-off:transition-none motion-on:group-hover/role:translate-x-[6px] laptop:text-[1.375rem]',
            role.current && 'text-accent-text',
          )}
          aria-hidden={role.current ? undefined : true}
        >
          {role.start}
        </span>
        <span className="font-mono text-caption tracking-label text-text-2 uppercase">
          {role.current
            ? t('Present')
            : t.rich('Period', {
                start: role.start,
                end: role.end ?? '',
                lead: (chunks) => (
                  <span className="absolute size-[1px] overflow-hidden whitespace-nowrap [clip-path:inset(50%)] laptop:static laptop:size-auto laptop:overflow-visible laptop:[clip-path:none]">
                    {chunks}
                  </span>
                ),
              })}
        </span>
      </p>
      <RoleDisclosure
        id={`experience-role-${role.slug}`}
        company={role.company}
        title={role.title}
        open={Boolean(role.current)}
        withImage={Boolean(role.image)}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <h3 className={LABEL}>{t('Responsibilities')}</h3>
            <ul className="m-0 flex list-[circle] flex-col gap-2 pl-3 font-body text-body leading-[1.55] text-text-2">
              {keyed(role.responsibilities).map((item) => (
                <li key={item.key}>{item.text}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className={LABEL}>{t('Contributions')}</h3>
            {keyed(role.contributions).map((item) => (
              <p
                key={item.key}
                className="m-0 max-w-[60ch] font-body text-body leading-[1.6] text-text-2"
              >
                {item.text}
              </p>
            ))}
          </div>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {keyed(role.stack.map((item) => item.name)).map((item) => (
              <li key={item.key}>
                <Tag>{item.text}</Tag>
              </li>
            ))}
          </ul>
        </div>
        {role.image ? (
          <figure className="m-0 border-bw border-solid border-divider [&_img]:block [&_img]:h-auto [&_img]:w-full">
            <Image
              src={role.image.src}
              width={role.image.width}
              height={role.image.height}
              alt={role.image.alt}
              sizes="(min-width: 1024px) 340px, 100vw"
            />
          </figure>
        ) : null}
      </RoleDisclosure>
    </li>
  )
}

const ExperiencePage = () => {
  const t = useTranslations('Experience')
  const current = useLocale()
  const locale = isLocale(current) ? current : 'pt'

  return (
    <>
      <section
        className="relative overflow-hidden border-b-bw border-solid border-divider bg-bg text-text"
        aria-labelledby="experience-title"
      >
        <div className={`${dotGrid} hidden laptop:block`} aria-hidden="true" />
        <div
          className={`page-container relative flex flex-col gap-4 py-6 laptop:flex-row laptop:items-end laptop:justify-between ${MAGNETIC}`}
        >
          <div className="flex flex-col gap-3">
            <p className="m-0 flex items-center gap-3 font-mono text-label tracking-label text-text-2 uppercase">
              <span
                className="hidden size-[12px] rounded-full bg-accent laptop:block"
                aria-hidden="true"
              />
              <span>
                {t('Eyebrow')} <span lang="ja">経歴</span>
              </span>
            </p>
            <h1
              id="experience-title"
              className="m-0 font-display text-display-l leading-[0.9] font-bold tracking-[-0.04em] wrap-anywhere uppercase laptop:leading-[0.86]"
            >
              {t('Title')}
            </h1>
          </div>
          <MagneticButton>
            <a
              className={`${buttonClassName('primary')} w-full laptop:mb-2 laptop:w-auto`}
              hrefLang={locale}
              href={`/files/${getResumePath(locale)}`}
              download
            >
              {t('Resume')} <span aria-hidden="true">↓</span>
            </a>
          </MagneticButton>
        </div>
      </section>
      <div className={`page-container relative mt-2 mb-6 text-text laptop:my-6 ${TIMELINE_VARS}`}>
        <span
          className={`${RAIL} bg-divider motion-on:animate-experience-draw-rail`}
          aria-hidden="true"
        />
        <span
          className={`${RAIL} bg-[linear-gradient(180deg,var(--accent)_0%,var(--accent-clear)_75%)] motion-on:animate-experience-draw-fill`}
          aria-hidden="true"
        />
        <ol className="relative m-0 list-none p-0" aria-label={t('ListLabel')}>
          {getRoles(locale).map((role) => (
            <RoleItem key={role.slug} role={role} />
          ))}
        </ol>
      </div>
    </>
  )
}

export default ExperiencePage
