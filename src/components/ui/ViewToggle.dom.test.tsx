import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ViewToggle, { type View } from './ViewToggle'

const labels = { label: 'Vista', gridLabel: 'Grade', listLabel: 'Lista' }

describe('ViewToggle no DOM', () => {
  it('é um grupo com o rótulo das props e dois botões que não enviam formulário', () => {
    render(<ViewToggle value="grid" onChange={() => undefined} {...labels} />)
    expect(screen.getByRole('group', { name: 'Vista' })).toBeTruthy()
    for (const button of screen.getAllByRole('button')) {
      expect(button).toHaveProperty('type', 'button')
    }
    expect(screen.getAllByRole('button')).toHaveLength(2)
  })

  it('cada botão tem o rótulo das props e informa a vista atual', () => {
    const { rerender } = render(<ViewToggle value="grid" onChange={() => undefined} {...labels} />)
    expect(screen.getByRole('button', { name: 'Grade', pressed: true })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Lista', pressed: false })).toBeTruthy()
    rerender(<ViewToggle value="list" onChange={() => undefined} {...labels} />)
    expect(screen.getByRole('button', { name: 'Grade', pressed: false })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Lista', pressed: true })).toBeTruthy()
  })

  it('o clique em cada botão chama onChange com a vista dele', async () => {
    const chosen: View[] = []
    render(<ViewToggle value="grid" onChange={(view) => chosen.push(view)} {...labels} />)
    await userEvent.click(screen.getByRole('button', { name: 'Grade' }))
    await userEvent.click(screen.getByRole('button', { name: 'Lista' }))
    expect(chosen).toEqual(['grid', 'list'])
  })

  it('desabilitado vale para os dois botões e bloqueia o clique', async () => {
    const onChange = vi.fn()
    render(<ViewToggle value="grid" onChange={onChange} disabled {...labels} />)
    for (const button of screen.getAllByRole('button')) {
      expect(button).toHaveProperty('disabled', true)
      await userEvent.click(button)
    }
    expect(onChange).not.toHaveBeenCalled()
  })

  it('os ícones são decorativos', () => {
    const { container } = render(<ViewToggle value="grid" onChange={() => undefined} {...labels} />)
    const icons = [...container.querySelectorAll('svg')]
    expect(icons).toHaveLength(2)
    for (const icon of icons) expect(icon.getAttribute('aria-hidden')).toBe('true')
  })
})

describe('ViewToggle em formulário GET', () => {
  const sendWith = async (button: string) => {
    let sent: string | null = null
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement
          sent = new FormData(event.currentTarget, submitter).get('vista') as string | null
        }}
      >
        <ViewToggle
          value="list"
          name="vista"
          values={{ grid: 'grade', list: 'lista' }}
          {...labels}
        />
      </form>,
    )
    await userEvent.click(screen.getByRole('button', { name: button }))
    return sent
  }

  it('com name, cada botão envia o formulário com o valor da própria vista', async () => {
    expect(await sendWith('Grade')).toBe('grade')
  })

  it('o outro botão envia o valor dele', async () => {
    expect(await sendWith('Lista')).toBe('lista')
  })

  it('continua informando a vista atual e não exige onChange', () => {
    render(<ViewToggle value="list" name="vista" {...labels} />)
    expect(screen.getByRole('button', { name: 'Lista', pressed: true })).toHaveProperty(
      'type',
      'submit',
    )
    expect(screen.getByRole('button', { name: 'Grade', pressed: false })).toBeTruthy()
  })
})
