import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Button from './Button'

describe('Button no DOM', () => {
  it('é um button que não envia formulário, com o texto das props', () => {
    render(<Button>Ver projetos</Button>)
    expect(screen.getByRole('button', { name: 'Ver projetos' })).toHaveProperty('type', 'button')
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
    await userEvent.click(screen.getByRole('button', { name: 'a' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('o CSS do botão chega ao elemento: altura mínima de 52px', () => {
    render(<Button>a</Button>)
    expect(getComputedStyle(screen.getByRole('button', { name: 'a' })).minHeight).toBe('52px')
  })
})
