import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it, vi } from 'vitest'
import type { BodySearchEngine, BodySearchLoader } from '@/features/journal/lib/bodySearch'
import { en, pt } from '@/messages'
import BodySearch from './BodySearch'

const record = (url: string, title: string, excerpt: string) => ({
  url,
  excerpt,
  meta: { title },
})

const engine = (records: ReturnType<typeof record>[]): BodySearchEngine => ({
  search: vi.fn(async () => ({ results: records.map((data) => ({ data: async () => data })) })),
})

const mount = (load: BodySearchLoader, locale: 'en' | 'pt' = 'pt', defaultValue = '') =>
  render(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <BodySearch load={load} defaultValue={defaultValue} />
    </NextIntlClientProvider>,
  )

const field = (locale: 'en' | 'pt' = 'pt') =>
  screen.getByRole('searchbox', { name: (locale === 'pt' ? pt : en).Journal.SearchLabel })

describe('BodySearch no DOM', () => {
  it('é o campo de busca do formulário, com o nome q e o valor inicial', () => {
    mount(async () => engine([]), 'pt', 'fila')
    const input = field() as HTMLInputElement
    expect(input.name).toBe('q')
    expect(input.value).toBe('fila')
  })

  it('digitar mostra os resultados do texto, com link, título e trecho destacado', async () => {
    const load = vi.fn(async () =>
      engine([
        record('/pt/journal/idem', 'Idempotência', 'uma chave de <mark>retry</mark> por pedido'),
      ]),
    )
    mount(load)
    await userEvent.type(field(), 'retry')

    const region = await screen.findByRole('region', { name: pt.Journal.BodySearch.Title })
    const link = within(region).getByRole('link', { name: /Idempotência/ })
    expect(link.getAttribute('href')).toBe('/pt/journal/idem')
    expect(within(region).getByText('retry').tagName).toBe('MARK')
    expect(within(region).getByText(/por pedido/)).toBeTruthy()
  })

  it('anuncia a quantidade de resultados numa região de status', async () => {
    mount(async () =>
      engine([
        record('/pt/journal/a', 'A', 'x <mark>termo</mark>'),
        record('/pt/journal/b', 'B', 'y <mark>termo</mark>'),
      ]),
    )
    await userEvent.type(field(), 'termo')
    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toBe('2 resultados no texto dos posts'),
    )
  })

  it('no idioma inglês usa os textos em inglês', async () => {
    mount(async () => engine([record('/en/journal/a', 'A', '<mark>term</mark>')]), 'en')
    await userEvent.type(field('en'), 'term')
    expect(await screen.findByRole('region', { name: en.Journal.BodySearch.Title })).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('1 result in the text of the posts')
  })

  it('não carrega o índice enquanto o termo é curto demais', async () => {
    const load = vi.fn(async () => engine([]))
    mount(load)
    await userEvent.type(field(), 'a')
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(load).not.toHaveBeenCalled()
    expect(screen.queryByRole('region', { name: pt.Journal.BodySearch.Title })).toBeNull()
  })

  it('sem resultados no texto, não mostra a seção', async () => {
    mount(async () => engine([]))
    await userEvent.type(field(), 'nadaaqui')
    await waitFor(() =>
      expect(screen.getByRole('status').textContent).toBe('nenhum resultado no texto dos posts'),
    )
    expect(screen.queryByRole('region', { name: pt.Journal.BodySearch.Title })).toBeNull()
  })

  it('sem índice (desenvolvimento), o campo segue funcionando e nada aparece', async () => {
    mount(async () => {
      throw new Error('404')
    })
    await userEvent.type(field(), 'termo')
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect((field() as HTMLInputElement).value).toBe('termo')
    expect(screen.queryByRole('region', { name: pt.Journal.BodySearch.Title })).toBeNull()
    expect(screen.getByRole('status').textContent).toBe('')
  })

  it('apagar o termo some com os resultados', async () => {
    mount(async () => engine([record('/pt/journal/a', 'A', '<mark>termo</mark>')]))
    await userEvent.type(field(), 'termo')
    await screen.findByRole('region', { name: pt.Journal.BodySearch.Title })
    await userEvent.clear(field())
    expect(screen.queryByRole('region', { name: pt.Journal.BodySearch.Title })).toBeNull()
  })

  it('com valor inicial no endereço, já busca no texto ao abrir', async () => {
    mount(async () => engine([record('/pt/journal/a', 'A', '<mark>fila</mark>')]), 'pt', 'fila')
    expect(await screen.findByRole('region', { name: pt.Journal.BodySearch.Title })).toBeTruthy()
  })
})
