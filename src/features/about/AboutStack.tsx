import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { focusRing } from '@/components/ui/styles'
import { getStackByCategory, STACK_LEVELS } from '@/lib/content/stack'
import { getStackUsage } from '@/lib/content/usage'
import type { Locale } from '@/lib/i18n/routing'
import { cn } from '@/lib/utils/cn'
import { stackHref } from './stackHref'
import { BLOCK, BLOCK_HEAD, BLOCK_TITLE, TITLE } from './styles'

const LEVEL_DOT = {
  daily: 'bg-accent-text',
  production: 'bg-[linear-gradient(90deg,var(--accent-text)_50%,transparent_50%)]',
  learning: 'bg-transparent',
} as const

const StackDot = ({ level }: { level: keyof typeof LEVEL_DOT }) => (
  <span
    className={`block size-[12px] flex-none box-border rounded-full border-bw border-solid border-accent-text ${LEVEL_DOT[level]}`}
    aria-hidden="true"
  />
)

const AboutStack = () => {
  const t = useTranslations('About.Stack')
  const locale = useLocale() as Locale
  const groups = getStackByCategory()

  return (
    <section id="stack" className={BLOCK} aria-labelledby="stack-title">
      <div className={BLOCK_HEAD}>
        <h2 id="stack-title" className={BLOCK_TITLE}>
          {t('Title')}
        </h2>
        <ul
          className="m-0 flex list-none flex-wrap gap-x-4 gap-y-3 p-0 font-mono text-[0.75rem] tracking-label text-text-2 uppercase"
          aria-label={t('LevelsLabel')}
        >
          {STACK_LEVELS.map((level) => (
            <li key={level} className="flex items-center gap-2">
              <StackDot level={level} />
              {t(`Levels.${level}`)}
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-4 laptop:grid-cols-[repeat(2,minmax(0,1fr))]">
        {groups.map((group, index) => (
          <div
            key={group.category}
            className={cn(
              'flex flex-col gap-3 border-bw border-solid border-divider bg-surface p-3 shadow-2 laptop:p-4',
              groups.length % 2 === 1 && index === groups.length - 1 && 'laptop:col-span-2',
            )}
          >
            <h3 className={`${TITLE} leading-none`}>{t(`Categories.${group.category}`)}</h3>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {group.items.map((item) =>
                getStackUsage(locale, item.id).projects.length > 0 ? (
                  <li key={item.id}>
                    <Link
                      className={`box-border flex min-h-[44px] items-center gap-2 border-bw border-solid border-border px-3 font-mono text-[0.75rem] font-bold text-text uppercase no-underline hover:border-accent laptop:min-h-0 laptop:border-divider laptop:bg-elevated laptop:py-1 laptop:normal-case pointer-coarse:min-h-[44px] ${focusRing}`}
                      data-level={item.level}
                      href={stackHref(locale, item.id)}
                      prefetch={false}
                    >
                      <StackDot level={item.level} />
                      <span>{item.name}</span>
                      <span className="visually-hidden">
                        {`, ${t(`Levels.${item.level}`)}. ${t('ItemTarget', { name: item.name })}`}
                      </span>
                    </Link>
                  </li>
                ) : (
                  <li key={item.id}>
                    <span
                      className="box-border flex min-h-[44px] items-center gap-2 border-bw border-solid border-divider px-3 font-mono text-[0.75rem] font-bold text-text uppercase laptop:min-h-0 laptop:bg-elevated laptop:py-1 laptop:normal-case"
                      data-level={item.level}
                    >
                      <StackDot level={item.level} />
                      <span>{item.name}</span>
                      <span className="visually-hidden">{`, ${t(`Levels.${item.level}`)}`}</span>
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>
        ))}
      </div>
      <div className="hidden items-center gap-4 font-mono text-[0.75rem] tracking-label text-text-2 uppercase laptop:flex">
        <p className="m-0 hidden text-accent-text laptop:ml-auto laptop:block">{t('Usage')}</p>
      </div>
    </section>
  )
}

export default AboutStack
