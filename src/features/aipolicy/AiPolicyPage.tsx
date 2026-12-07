import { useLocale, useTranslations } from 'next-intl'
import { localizedHref } from '@/components/layout/nav'
import ButtonLink from '@/components/ui/ButtonLink'
import Eyebrow from '@/components/ui/Eyebrow'
import PageHero from '@/components/ui/PageHero'
import { focusRing } from '@/components/ui/styles'
import Tag from '@/components/ui/Tag'
import { CONTENT_LICENSE } from '@/lib/content/license'
import { searchCrawlers, trainingCrawlers } from '@/lib/seo/aiCrawlers'
import BreadcrumbJsonLd from '@/lib/seo/BreadcrumbJsonLd'

const BLOCK = 'flex flex-col gap-3 border-t-bw border-solid border-divider py-5'

const BLOCK_TITLE =
  'm-0 font-display text-h2 leading-none font-bold tracking-display-l uppercase laptop:text-[2.25rem]'

const TEXT = 'm-0 max-w-[48rem] font-body text-body leading-body-l text-text-2'

const LIST = 'm-0 flex list-none flex-wrap gap-2 p-0'

const FILE_LINK = `inline-flex min-h-[44px] min-w-[44px] items-center font-mono text-label tracking-label text-text underline ${focusRing}`

const FILES = [
  { key: 'Robots', href: '/robots.txt' },
  { key: 'Llms', href: '/llms.txt' },
  { key: 'Sitemap', href: '/sitemap.xml' },
] as const

const AiPolicyPage = () => {
  const t = useTranslations('AiPolicy')
  const locale = useLocale()

  const crawlers = (names: readonly string[]) => (
    <ul className={LIST}>
      {names.map((name) => (
        <li key={name}>
          <Tag>{name}</Tag>
        </li>
      ))}
    </ul>
  )

  return (
    <>
      <BreadcrumbJsonLd page="aiPolicy" />
      <PageHero
        labelledBy="ai-policy-title"
        dots="laptop"
        className="flex flex-col gap-4 py-6 laptop:py-7"
      >
        <Eyebrow from="laptop" className="text-[0.75rem]">
          <span>{t('Eyebrow')}</span>
        </Eyebrow>
        <h1
          id="ai-policy-title"
          className="m-0 font-display text-h1 leading-h1 font-bold tracking-display-l wrap-anywhere uppercase laptop:text-[4.5rem]"
        >
          {t('Title')}
        </h1>
        <p className={TEXT}>{t('Intro')}</p>
      </PageHero>
      <div className="bg-bg text-text">
        <div className="page-container py-4 laptop:py-6">
          <section className={BLOCK} aria-labelledby="ai-search-title">
            <h2 id="ai-search-title" className={BLOCK_TITLE}>
              {t('Search.Title')}
            </h2>
            <p className={TEXT}>{t('Search.Text')}</p>
            {crawlers(searchCrawlers)}
          </section>
          <section className={BLOCK} aria-labelledby="ai-training-title">
            <h2 id="ai-training-title" className={BLOCK_TITLE}>
              {t('Training.Title')}
            </h2>
            <p className={TEXT}>{t('Training.Text')}</p>
            {crawlers(trainingCrawlers)}
          </section>
          <section className={BLOCK} aria-labelledby="ai-files-title">
            <h2 id="ai-files-title" className={BLOCK_TITLE}>
              {t('Files.Title')}
            </h2>
            <ul className="m-0 flex list-none flex-wrap gap-4 p-0">
              {FILES.map(({ key, href }) => (
                <li key={key}>
                  <a className={FILE_LINK} href={href}>
                    {t(`Files.${key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <section id="licenca" className={BLOCK} aria-labelledby="ai-license-title">
            <h2 id="ai-license-title" className={BLOCK_TITLE}>
              {t('License.Title')}
            </h2>
            <p className={TEXT}>{t('License.Text')}</p>
            <a
              className={FILE_LINK}
              href={CONTENT_LICENSE.url}
              target="_blank"
              rel="license noopener noreferrer"
            >
              {t('License.Link')}
            </a>
          </section>
          <section className={BLOCK} aria-labelledby="ai-contact-title">
            <h2 id="ai-contact-title" className="visually-hidden">
              {t('Contact.Link')}
            </h2>
            <p className={TEXT}>{t('Contact.Text')}</p>
            <ButtonLink className="self-start" href={localizedHref(locale, '/contato')}>
              {t('Contact.Link')}
            </ButtonLink>
          </section>
        </div>
      </div>
    </>
  )
}

export default AiPolicyPage
