import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { pt } from '@/messages'
import ErrorScreen from './ErrorScreen'

const copy = pt.Error

describe('tela de erro', () => {
  it('é uma região nomeada pelo título, que é o h1 por padrão', () => {
    render(<ErrorScreen copy={copy} homeHref="/pt" onRetry={() => undefined} />)
    const heading = screen.getByRole('heading', { level: 1, name: copy.Heading })
    expect(screen.getByRole('region', { name: copy.Heading })).toBeTruthy()
    expect(heading.id).toBe('error-title')
  })

  it('traz a chamada e a descrição', () => {
    const { container } = render(
      <ErrorScreen copy={copy} homeHref="/pt" onRetry={() => undefined} />,
    )
    expect(container.textContent).toContain(copy.Eyebrow)
    expect(container.textContent).toContain(copy.Description)
  })

  it('dentro de outra página o título desce para h2 e o id segue o prefixo', () => {
    render(
      <ErrorScreen
        copy={copy}
        homeHref="/pt"
        onRetry={() => undefined}
        id="secao"
        headingLevel={2}
      />,
    )
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
    const heading = screen.getByRole('heading', { level: 2, name: copy.Heading })
    expect(heading.id).toBe('secao-title')
    expect(screen.getByRole('region', { name: copy.Heading })).toBeTruthy()
  })

  it('tentar de novo chama a recuperação', async () => {
    const onRetry = vi.fn()
    render(<ErrorScreen copy={copy} homeHref="/pt" onRetry={onRetry} />)
    await userEvent.click(screen.getByRole('button', { name: copy.Retry }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('o link de volta leva ao endereço pedido', () => {
    render(<ErrorScreen copy={copy} homeHref="/en" onRetry={() => undefined} />)
    expect(screen.getByRole('link', { name: copy.Home }).getAttribute('href')).toBe('/en')
  })

  it('declara o idioma quando pedido e usa a variante compacta', () => {
    render(<ErrorScreen copy={copy} homeHref="/pt" onRetry={() => undefined} lang="pt" compact />)
    const region = screen.getByRole('region', { name: copy.Heading })
    expect(region.getAttribute('lang')).toBe('pt')
    expect(region.classList.contains('error-screen--compact')).toBe(true)
  })

  it('sem pedido, não declara idioma nem é compacta', () => {
    render(<ErrorScreen copy={copy} homeHref="/pt" onRetry={() => undefined} />)
    const region = screen.getByRole('region', { name: copy.Heading })
    expect(region.hasAttribute('lang')).toBe(false)
    expect(region.classList.contains('error-screen--compact')).toBe(false)
  })

  it('o fundo pontilhado é decorativo', () => {
    const { container } = render(
      <ErrorScreen copy={copy} homeHref="/pt" onRetry={() => undefined} />,
    )
    const dots = container.querySelector('.error-screen__dots')
    expect(dots?.getAttribute('aria-hidden')).toBe('true')
  })
})
