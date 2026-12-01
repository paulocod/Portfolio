import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '../layout/nav'
import Tag from '../ui/Tag'
import { STACK, STACK_LEVELS } from './stack'

const AboutStack = () => {
  const t = useTranslations('About.Stack')
  const projects = useTranslations('Projects')
  const locale = useLocale()

  return (
    <section id="stack" className="about-block about-stack" aria-labelledby="stack-title">
      <div className="page-container">
        <div className="about-block__head">
          <h2 id="stack-title" className="about-block__title">
            {t('Title')}
          </h2>
          <ul className="about-stack__levels" aria-label={t('LevelsLabel')}>
            {STACK_LEVELS.map((level) => (
              <li key={level}>
                <Tag>{t(`Levels.${level}`)}</Tag>
              </li>
            ))}
          </ul>
        </div>
        <div className="about-stack__groups">
          {STACK.map((group) => (
            <div key={group.key} className="about-stack__group">
              <h3 className="about-stack__group-title">{t(`Groups.${group.key}`)}</h3>
              <ul className="about-stack__items">
                {group.items.map((item) => {
                  const name = t(`Items.${item.key}`)
                  return (
                    <li key={item.key} className="about-stack__item">
                      <span className="about-stack__name">{name}</span>
                      <Tag>{t(`Levels.${item.level}`)}</Tag>
                      <ul
                        className="about-stack__projects"
                        aria-label={t('ProjectsLabel', { name })}
                      >
                        {item.projects.map((slug) => (
                          <li key={slug}>
                            <Link
                              className="about-stack__link"
                              href={localizedHref(locale, `/projetos/${slug}`)}
                              prefetch={false}
                            >
                              {projects(`Items.${slug}.title`)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default AboutStack
