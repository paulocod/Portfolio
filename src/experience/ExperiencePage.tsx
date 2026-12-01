import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { getRoles, type Role } from '../content/roles'
import { isLocale } from '../i18n/routing'
import { buttonClassName } from '../ui/Button'
import Tag from '../ui/Tag'
import { getResumePath } from '../utils/helpers'
import './experience.css'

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
    <li className={role.current ? 'experience-role experience-role--current' : 'experience-role'}>
      <span className="experience-role__dot" aria-hidden="true" />
      <p className="experience-role__when">
        <span className="experience-role__year" aria-hidden={role.current ? undefined : true}>
          {role.start}
        </span>
        <span className="experience-role__period">
          {role.current
            ? t('Present')
            : t.rich('Period', {
                start: role.start,
                end: role.end ?? '',
                lead: (chunks) => <span className="experience-role__period-start">{chunks}</span>,
              })}
        </span>
      </p>
      <details className="experience-role__details" open={role.current}>
        <summary className="experience-role__summary">
          <h2 className="experience-role__company">{role.company}</h2>
          <span className="experience-role__title">{role.title}</span>
          <span className="experience-role__toggle" aria-hidden="true" />
        </summary>
        <div
          className={
            role.image
              ? 'experience-role__body experience-role__body--with-image'
              : 'experience-role__body'
          }
        >
          <div className="experience-role__text">
            <div className="experience-role__block">
              <h3 className="experience-role__label">{t('Responsibilities')}</h3>
              <ul className="experience-role__list">
                {keyed(role.responsibilities).map((item) => (
                  <li key={item.key}>{item.text}</li>
                ))}
              </ul>
            </div>
            <div className="experience-role__block">
              <h3 className="experience-role__label">{t('Contributions')}</h3>
              {keyed(role.contributions).map((item) => (
                <p key={item.key} className="experience-role__paragraph">
                  {item.text}
                </p>
              ))}
            </div>
            <ul className="experience-role__stack">
              {role.stack.map((item) => (
                <li key={item.custom ? `custom-${item.name}` : item.id}>
                  <Tag>{item.name}</Tag>
                </li>
              ))}
            </ul>
          </div>
          {role.image ? (
            <figure className="experience-role__figure">
              <Image
                src={role.image.src}
                width={role.image.width}
                height={role.image.height}
                alt={role.image.alt}
                sizes="(min-width: 1024px) 340px, 100vw"
              />
            </figure>
          ) : null}
        </div>
      </details>
    </li>
  )
}

const ExperiencePage = () => {
  const t = useTranslations('Experience')
  const current = useLocale()
  const locale = isLocale(current) ? current : 'pt'

  return (
    <>
      <section className="experience-hero" aria-labelledby="experience-title">
        <div className="experience-hero__dots" aria-hidden="true" />
        <div className="page-container experience-hero__inner">
          <div className="experience-hero__heading">
            <p className="experience-hero__eyebrow">
              <span className="experience-hero__mark" aria-hidden="true" />
              <span>
                {t('Eyebrow')} <span lang="ja">経歴</span>
              </span>
            </p>
            <h1 id="experience-title" className="experience-hero__title">
              {t('Title')}
            </h1>
          </div>
          <a
            className={`${buttonClassName('primary')} experience-hero__resume`}
            hrefLang={locale}
            href={`/files/${getResumePath(locale)}`}
            download
          >
            {t('Resume')} <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>
      <div className="page-container experience-timeline">
        <span className="experience-timeline__rail" aria-hidden="true" />
        <span className="experience-timeline__fill" aria-hidden="true" />
        <ol className="experience-roles" aria-label={t('ListLabel')}>
          {getRoles(locale).map((role) => (
            <RoleItem key={role.slug} role={role} />
          ))}
        </ol>
      </div>
    </>
  )
}

export default ExperiencePage
