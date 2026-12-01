import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { getStackByCategory, STACK, STACK_LEVELS } from '../content/stack'
import type { Locale } from '../i18n/routing'
import { stackHref } from './stackHref'

const AboutStack = () => {
  const t = useTranslations('About.Stack')
  const locale = useLocale() as Locale
  const groups = getStackByCategory()

  return (
    <section id="stack" className="about-block about-stack" aria-labelledby="stack-title">
      <div className="about-block__head">
        <h2 id="stack-title" className="about-block__title">
          {t('Title')}
        </h2>
        <p className="about-block__meta">
          {t('Meta', { items: STACK.length, categories: groups.length })}
        </p>
      </div>
      <div className="about-stack__groups">
        {groups.map((group) => (
          <div key={group.category} className="about-stack__group">
            <h3 className="about-stack__category">{t(`Categories.${group.category}`)}</h3>
            <ul className="about-stack__items">
              {group.items.map((item) => (
                <li key={item.id}>
                  <Link
                    className={`about-stack__item about-stack__item--${item.level}`}
                    href={stackHref(locale, item.id)}
                    prefetch={false}
                  >
                    <span className="about-stack__dot" aria-hidden="true" />
                    <span className="about-stack__name">{item.name}</span>
                    <span className="visually-hidden">
                      {`, ${t(`Levels.${item.level}`)}. ${t('ItemTarget', { name: item.name })}`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="about-stack__foot">
        <ul className="about-stack__legend" aria-label={t('LevelsLabel')}>
          {STACK_LEVELS.map((level) => (
            <li key={level} className={`about-stack__level about-stack__level--${level}`}>
              <span className="about-stack__dot" aria-hidden="true" />
              {t(`Levels.${level}`)}
            </li>
          ))}
        </ul>
        <p className="about-stack__usage">{t('Usage')}</p>
      </div>
    </section>
  )
}

export default AboutStack
