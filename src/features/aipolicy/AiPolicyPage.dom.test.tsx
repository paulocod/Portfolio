import { render, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { searchCrawlers, trainingCrawlers } from '@/lib/seo/aiCrawlers'
import { en, pt } from '@/messages'
import AiPolicyPage from './AiPolicyPage'

const mount = (locale: 'pt' | 'en') =>
  render(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <AiPolicyPage />
    </NextIntlClientProvider>,
  )

const section = (name: string) => screen.getByRole('region', { name })

const items = (name: string) =>
  within(section(name))
    .getAllByRole('listitem')
    .map((item) => item.textContent)

describe('política de IA', () => {
  it.each(['pt', 'en'] as const)('em %s, tem um h1 com o título e a introdução', (locale) => {
    mount(locale)
    const messages = locale === 'pt' ? pt : en
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(messages.AiPolicy.Title)
    expect(screen.getByText(messages.AiPolicy.Intro)).toBeTruthy()
  })

  it('lista os crawlers de busca como permitidos, os mesmos do robots', () => {
    mount('pt')
    expect(items(pt.AiPolicy.Search.Title)).toEqual(searchCrawlers)
    expect(
      within(section(pt.AiPolicy.Search.Title)).getByText(pt.AiPolicy.Search.Text),
    ).toBeTruthy()
  })

  it('lista os crawlers de treinamento como bloqueados, os mesmos do robots', () => {
    mount('en')
    expect(items(en.AiPolicy.Training.Title)).toEqual(trainingCrawlers)
    expect(
      within(section(en.AiPolicy.Training.Title)).getByText(en.AiPolicy.Training.Text),
    ).toBeTruthy()
  })

  it('aponta para robots.txt, llms.txt e sitemap.xml', () => {
    mount('pt')
    const files = section(pt.AiPolicy.Files.Title)
    const hrefs = within(files)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))
    expect(hrefs).toEqual(['/robots.txt', '/llms.txt', '/sitemap.xml'])
  })

  it('leva ao contato no idioma da página', () => {
    mount('en')
    expect(screen.getByRole('link', { name: en.AiPolicy.Contact.Link }).getAttribute('href')).toBe(
      '/en/contato',
    )
  })
})

describe('licença na política de IA', () => {
  it.each(['pt', 'en'] as const)(
    'em %s, a seção Licença diz que os textos são CC BY-NC 4.0 e o código é MIT, com link para a licença',
    (locale) => {
      mount(locale)
      const messages = locale === 'pt' ? pt : en
      const region = section(messages.AiPolicy.License.Title)
      expect(region.getAttribute('id')).toBe('licenca')
      expect(within(region).getByText(messages.AiPolicy.License.Text)).toBeTruthy()
      expect(messages.AiPolicy.License.Text).toMatch(/CC BY-NC 4\.0/)
      expect(messages.AiPolicy.License.Text).toMatch(/MIT/)
      const link = within(region).getByRole('link', { name: messages.AiPolicy.License.Link })
      expect(link.getAttribute('href')).toBe('https://creativecommons.org/licenses/by-nc/4.0/')
      expect(link.getAttribute('rel')).toBe('license noopener noreferrer')
      expect(link.getAttribute('target')).toBe('_blank')
    },
  )
})
