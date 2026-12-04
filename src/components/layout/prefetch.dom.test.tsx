import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import AboutStack from '@/features/about/AboutStack'
import { STACK } from '@/lib/content/stack'
import { en } from '@/messages'
import { MobileMenu } from './MobileMenu'
import { PrimaryNav } from './PrimaryNav'
import SiteFooter from './SiteFooter'

vi.mock('next/link', () => ({
  default: ({ prefetch, href, children, ...rest }: Record<string, unknown>) => (
    <a href={href as string} data-prefetch={String(prefetch)} {...rest}>
      {children as never}
    </a>
  ),
}))

const withIntl = (node: ReactNode) =>
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      {node}
    </NextIntlClientProvider>,
  )

const internalLinks = () =>
  screen
    .queryAllByRole('link', { hidden: true })
    .filter((link) => link.getAttribute('href')?.startsWith('/en'))
    .filter((link) => link.hasAttribute('data-prefetch'))
    .map((link) => ({
      href: link.getAttribute('href') ?? '',
      prefetch: link.getAttribute('data-prefetch'),
    }))

describe('prefetch dos destinos que ainda não existem', () => {
  it('o menu principal não faz prefetch dos seis destinos, com o Início', () => {
    withIntl(<PrimaryNav locale="en" pathname="/en" />)
    const links = internalLinks()
    expect(links.map((link) => link.href)).toEqual([
      '/en',
      '/en/sobre',
      '/en/projetos',
      '/en/experiencia',
      '/en/journal',
      '/en/contato',
    ])
    for (const link of links) expect(link.prefetch, link.href).toBe('false')
  })

  it('o menu do celular não faz prefetch de nenhum link, logo incluído', () => {
    withIntl(<MobileMenu locale="en" pathname="/en" />)
    const links = internalLinks()
    expect(links).toHaveLength(7)
    for (const link of links) expect(link.prefetch, link.href).toBe('false')
  })

  it('o rodapé não faz prefetch dos destinos', () => {
    withIntl(<SiteFooter locale="en" />)
    const links = internalLinks().filter((link) => link.href !== '/en')
    expect(links).toHaveLength(5)
    for (const link of links) expect(link.prefetch, link.href).toBe('false')
  })

  it('os itens da stack na Sobre não fazem prefetch dos projetos', () => {
    withIntl(<AboutStack />)
    const links = internalLinks()
    expect(links).toHaveLength(STACK.length)
    for (const link of links) expect(link.prefetch, link.href).toBe('false')
  })
})
