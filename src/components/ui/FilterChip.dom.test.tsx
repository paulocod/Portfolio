import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import FilterChip from './FilterChip'

const submitted = async (chip: React.ReactElement, name: string) => {
  let sent: string | null = null
  render(
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement
        sent = new FormData(event.currentTarget, submitter).get(name) as string | null
      }}
    >
      {chip}
    </form>,
  )
  await userEvent.click(screen.getByRole('button'))
  return sent
}

describe('FilterChip no DOM', () => {
  it('é um button que não envia formulário, com o texto das props', () => {
    render(<FilterChip pressed={false}>Backend</FilterChip>)
    expect(screen.getByRole('button', { name: 'Backend' })).toHaveProperty('type', 'button')
  })

  it('informa o estado em aria-pressed', () => {
    render(
      <>
        <FilterChip pressed>ligado</FilterChip>
        <FilterChip pressed={false}>desligado</FilterChip>
      </>,
    )
    expect(screen.getByRole('button', { name: 'ligado', pressed: true })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'desligado', pressed: false })).toBeTruthy()
  })

  it('chama o onClick ao clicar', async () => {
    const onClick = vi.fn()
    render(
      <FilterChip pressed={false} onClick={onClick}>
        a
      </FilterChip>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'a' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('com type submit, envia o formulário com o nome e o valor do chip', async () => {
    const sent = await submitted(
      <FilterChip pressed={false} type="submit" name="tema" value="iot">
        IoT
      </FilterChip>,
      'tema',
    )
    expect(sent).toBe('iot')
  })

  it('com type button, não envia o formulário', async () => {
    const sent = await submitted(
      <FilterChip pressed={false} name="tema" value="iot">
        IoT
      </FilterChip>,
      'tema',
    )
    expect(sent).toBeNull()
  })

  it('desabilitado não dispara o clique', async () => {
    const onClick = vi.fn()
    render(
      <FilterChip pressed={false} disabled onClick={onClick}>
        a
      </FilterChip>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'a' }))
    expect(onClick).not.toHaveBeenCalled()
  })
})
