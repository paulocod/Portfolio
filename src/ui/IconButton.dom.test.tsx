import { X } from '@phosphor-icons/react/ssr'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import IconButton from './IconButton'

describe('IconButton no DOM', () => {
  it('é um button que não envia formulário, com nome acessível e dica das props', () => {
    render(<IconButton label="Fechar" icon={<X />} />)
    const button = screen.getByRole('button', { name: 'Fechar' })
    expect(button).toHaveProperty('type', 'button')
    expect(button.getAttribute('title')).toBe('Fechar')
  })

  it('o ícone fica escondido do leitor de tela', () => {
    render(<IconButton label="Fechar" icon={<X />} />)
    const hidden = screen.getByRole('button', { name: 'Fechar' }).querySelector('svg')
    expect(hidden?.closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('chama o onClick ao clicar', async () => {
    const onClick = vi.fn()
    render(<IconButton label="Fechar" icon={<X />} onClick={onClick} />)
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('desabilitado não dispara o clique', async () => {
    const onClick = vi.fn()
    render(<IconButton label="Fechar" icon={<X />} disabled onClick={onClick} />)
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(onClick).not.toHaveBeenCalled()
  })
})
