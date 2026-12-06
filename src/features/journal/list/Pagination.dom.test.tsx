import { render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import type { JournalQuery } from '@/features/journal/lib/journalQuery'
import { en, pt } from '@/messages'
import Pagination from './Pagination'

const none: JournalQuery = { view: 'grade', type: null, subject: null, q: '' }

const render = (locale: 'en' | 'pt', page: number, pages: number, query = none) =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <Pagination query={query} page={page} pages={pages} />
    </NextIntlClientProvider>,
  )

const nav = (locale: 'en' | 'pt' = 'pt') =>
  screen.queryByRole('navigation', { name: (locale === 'pt' ? pt : en).Journal.Pagination.Label })

describe('Pagination no DOM', () => {
  it('com uma página só, não aparece', () => {
    render('pt', 1, 1)
    expect(nav()).toBeNull()
  })

  it('na primeira página só há a próxima, para a página 2', () => {
    render('pt', 1, 3)
    const region = within(nav() as HTMLElement)
    expect(region.queryByRole('link', { name: pt.Journal.Pagination.Previous })).toBeNull()
    const next = region.getByRole('link', { name: pt.Journal.Pagination.Next })
    expect(next.getAttribute('href')).toBe('/pt/journal/pagina/2')
    expect(next.getAttribute('rel')).toBe('next')
  })

  it('no meio há a anterior e a próxima, e a anterior da página 2 é o /journal', () => {
    render('pt', 2, 3)
    const region = within(nav() as HTMLElement)
    const previous = region.getByRole('link', { name: pt.Journal.Pagination.Previous })
    expect(previous.getAttribute('href')).toBe('/pt/journal')
    expect(previous.getAttribute('rel')).toBe('prev')
    expect(
      region.getByRole('link', { name: pt.Journal.Pagination.Next }).getAttribute('href'),
    ).toBe('/pt/journal/pagina/3')
  })

  it('na última só há a anterior', () => {
    render('pt', 3, 3)
    const region = within(nav() as HTMLElement)
    expect(
      region.getByRole('link', { name: pt.Journal.Pagination.Previous }).getAttribute('href'),
    ).toBe('/pt/journal/pagina/2')
    expect(region.queryByRole('link', { name: pt.Journal.Pagination.Next })).toBeNull()
  })

  it('diz em que página está', () => {
    render('pt', 2, 5)
    expect(within(nav() as HTMLElement).getByText('Página 2 de 5')).toBeTruthy()
  })

  it('em inglês usa os textos e o prefixo em inglês', () => {
    render('en', 2, 4)
    const region = within(nav('en') as HTMLElement)
    expect(region.getByText('Page 2 of 4')).toBeTruthy()
    expect(
      region.getByRole('link', { name: en.Journal.Pagination.Next }).getAttribute('href'),
    ).toBe('/en/journal/pagina/3')
    expect(
      region.getByRole('link', { name: en.Journal.Pagination.Previous }).getAttribute('href'),
    ).toBe('/en/journal')
  })

  it('os links levam os filtros na consulta', () => {
    render('pt', 2, 3, { view: 'lista', type: 'video', subject: 'infra', q: 'fila' })
    const region = within(nav() as HTMLElement)
    expect(
      region.getByRole('link', { name: pt.Journal.Pagination.Next }).getAttribute('href'),
    ).toBe('/pt/journal/pagina/3?tipo=video&assunto=infra&q=fila&vista=lista')
    expect(
      region.getByRole('link', { name: pt.Journal.Pagination.Previous }).getAttribute('href'),
    ).toBe('/pt/journal?tipo=video&assunto=infra&q=fila&vista=lista')
  })
})
