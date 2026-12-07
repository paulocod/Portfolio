import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ButtonLink from './ButtonLink'

describe('ButtonLink no DOM', () => {
  it('ativo é um link com href e a classe do botão', () => {
    render(<ButtonLink href="/pt/projetos">Ver projetos</ButtonLink>)
    const link = screen.getByRole('link', { name: 'Ver projetos' })
    expect(link.getAttribute('href')).toBe('/pt/projetos')
    expect(link.dataset.variant).toBe('primary')
  })

  it('aceita a variante secundária e classe extra de layout', () => {
    render(
      <ButtonLink href="/pt" variant="secondary" className="cta">
        a
      </ButtonLink>,
    )
    const link = screen.getByRole('link', { name: 'a' })
    expect(link.dataset.variant).toBe('secondary')
    expect(link.classList.contains('cta')).toBe(true)
  })

  it('desabilitado vira um botão sem destino, então clique e Enter não navegam', () => {
    render(
      <ButtonLink href="/pt/projetos" variant="secondary" className="cta" disabled>
        Ver projetos
      </ButtonLink>,
    )
    expect(screen.queryByRole('link')).toBeNull()
    const button = screen.getByRole('button', { name: 'Ver projetos' })
    expect(button).toHaveProperty('disabled', true)
    expect(button.hasAttribute('href')).toBe(false)
    expect(button.dataset.variant).toBe('secondary')
    expect(button.classList.contains('cta')).toBe(true)
  })

  it('ativo repassa ao link o aria-label, o target e o rel', () => {
    render(
      <ButtonLink href="https://github.com" aria-label="GitHub" target="_blank" rel="noopener">
        a
      </ButtonLink>,
    )
    const link = screen.getByRole('link', { name: 'GitHub' })
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener')
  })

  it('desabilitado mantém o nome acessível e descarta o que só vale para link', () => {
    render(
      <ButtonLink
        href="https://github.com"
        aria-label="GitHub"
        target="_blank"
        rel="noopener"
        disabled
      >
        a
      </ButtonLink>,
    )
    const button = screen.getByRole('button', { name: 'GitHub' })
    expect(button.hasAttribute('target')).toBe(false)
    expect(button.hasAttribute('rel')).toBe(false)
  })
})
