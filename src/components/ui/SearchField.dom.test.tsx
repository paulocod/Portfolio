import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import SearchField from './SearchField'

describe('SearchField no DOM', () => {
  it('é um campo de busca com o rótulo ligado ao input', () => {
    render(<SearchField label="Buscar artigos" />)
    const input = screen.getByLabelText('Buscar artigos')
    expect(input).toHaveProperty('type', 'search')
    expect(screen.getByRole('searchbox', { name: 'Buscar artigos' })).toBe(input)
  })

  it('dois campos na mesma tela têm cada um o próprio rótulo', () => {
    render(
      <>
        <SearchField label="Um" />
        <SearchField label="Dois" />
      </>,
    )
    expect(screen.getByLabelText('Um')).not.toBe(screen.getByLabelText('Dois'))
  })

  it('aceita id, nome, placeholder e valor das props', () => {
    render(
      <SearchField
        label="Buscar"
        id="busca"
        name="q"
        placeholder="react, sql"
        defaultValue="sql"
      />,
    )
    const input = screen.getByLabelText('Buscar') as HTMLInputElement
    expect(input.id).toBe('busca')
    expect(input.name).toBe('q')
    expect(input.placeholder).toBe('react, sql')
    expect(input.value).toBe('sql')
  })

  it('o que a pessoa digita vira o valor do campo', async () => {
    render(<SearchField label="Buscar" />)
    const input = screen.getByLabelText('Buscar') as HTMLInputElement
    await userEvent.type(input, 'idempotencia')
    expect(input.value).toBe('idempotencia')
  })

  it('com o rótulo escondido, o campo continua com o mesmo nome acessível', () => {
    render(<SearchField label="Buscar" hideLabel />)
    expect(screen.getByRole('searchbox', { name: 'Buscar' })).toBeTruthy()
  })

  it('o ícone é decorativo', () => {
    const { container } = render(<SearchField label="Buscar" />)
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('desabilitado não aceita digitação', async () => {
    render(<SearchField label="Buscar" disabled />)
    const input = screen.getByLabelText('Buscar') as HTMLInputElement
    await userEvent.type(input, 'a')
    expect(input.value).toBe('')
  })
})
