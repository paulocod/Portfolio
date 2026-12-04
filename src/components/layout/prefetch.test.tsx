import { NextIntlClientProvider } from 'next-intl'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import AboutStack from '../../features/about/AboutStack'
import { STACK } from '../../lib/content/stack'
import { en } from '../../messages'
import { PrimaryNav } from './PrimaryNav'
import SiteFooter from './SiteFooter'

vi.mock('next/link', () => ({
  default: ({ prefetch, href, children, ...rest }: Record<string, unknown>) => (
    <a href={href as string} data-prefetch={String(prefetch)} {...rest}>
      {children as never}
    </a>
  ),
}))

const withIntl = (node: React.ReactNode) =>
  renderToString(
    <NextIntlClientProvider locale="en" messages={en}>
      {node}
    </NextIntlClientProvider>,
  )

const internalLinks = (html: string) =>
  [...html.matchAll(/<a\b[^>]*href="(\/en[^"]*)"[^>]*data-prefetch="([^"]*)"/g)].map(
    ([, href, prefetch]) => ({ href, prefetch }),
  )

describe('prefetch dos destinos que ainda não existem', () => {
  it('o menu principal não faz prefetch dos seis destinos, com o Início', () => {
    const links = internalLinks(withIntl(<PrimaryNav locale="en" pathname="/en" />))
    expect(links).toHaveLength(6)
    for (const link of links) expect(link.prefetch, link.href).toBe('false')
  })

  it('o rodapé não faz prefetch dos destinos', () => {
    const links = internalLinks(withIntl(<SiteFooter locale="en" />)).filter(
      (link) => link.href !== '/en',
    )
    expect(links).toHaveLength(5)
    for (const link of links) expect(link.prefetch, link.href).toBe('false')
  })

  it('os itens da stack na Sobre não fazem prefetch dos projetos', () => {
    const links = internalLinks(withIntl(<AboutStack />))
    expect(links).toHaveLength(STACK.length)
    for (const link of links) expect(link.prefetch, link.href).toBe('false')
  })
})
