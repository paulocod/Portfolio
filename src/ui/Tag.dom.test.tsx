import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Tag from './Tag'

describe('Tag no DOM', () => {
  it('a preenchida é o padrão e o contorno vem por variante', () => {
    render(
      <>
        <Tag>preenchida</Tag>
        <Tag variant="outline">contorno</Tag>
      </>,
    )
    expect(screen.getByText('preenchida').className).toBe('ui-tag')
    expect(screen.getByText('contorno').className).toBe('ui-tag ui-tag--outline')
  })

  it('é texto estático, sem papel de controle', () => {
    const { container } = render(<Tag>TypeScript</Tag>)
    expect(screen.getByText('TypeScript').tagName).toBe('SPAN')
    expect(container.querySelector('button, a, input, [role]')).toBeNull()
  })
})
