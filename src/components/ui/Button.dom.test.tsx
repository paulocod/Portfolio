import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Button, { buttonClassName } from './Button'

describe('Button no DOM', () => {
  it('é um button que não envia formulário, com o texto das props', () => {
    render(<Button>Ver projetos</Button>)
    expect(screen.getByRole('button', { name: 'Ver projetos' })).toHaveProperty('type', 'button')
  })

  it('o principal é o padrão e o secundário vem por variante', () => {
    render(
      <>
        <Button>principal</Button>
        <Button variant="secondary">secundário</Button>
      </>,
    )
    expect(screen.getByRole('button', { name: 'principal' }).className).toBe(
      'ui-button ui-button--primary',
    )
    expect(screen.getByRole('button', { name: 'secundário' }).className).toBe(
      'ui-button ui-button--secondary',
    )
  })

  it('aceita submit e classe extra de layout', () => {
    render(
      <Button type="submit" className="cta">
        a
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'a' })
    expect(button).toHaveProperty('type', 'submit')
    expect(button.className).toBe('ui-button ui-button--primary cta')
  })

  it('chama o onClick ao clicar', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>a</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'a' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('desabilitado não dispara o clique', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        a
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'a' })
    expect(button).toHaveProperty('disabled', true)
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('o CSS do botão chega ao elemento: altura mínima de 52px', () => {
    render(<Button>a</Button>)
    expect(getComputedStyle(screen.getByRole('button', { name: 'a' })).minHeight).toBe('52px')
  })

  it('a classe serve para link com cara de botão', () => {
    expect(buttonClassName('secondary')).toBe('ui-button ui-button--secondary')
  })
})
