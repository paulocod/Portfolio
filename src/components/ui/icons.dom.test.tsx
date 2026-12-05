import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PauseIcon, ThemeIcon } from './icons'

describe('ícones do desenho no DOM', () => {
  it.each([
    ['tema', ThemeIcon],
    ['pausa', PauseIcon],
  ])('o ícone de %s é um svg decorativo', (_name, Icon) => {
    const { container } = render(<Icon />)
    const svg = container.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg?.getAttribute('aria-hidden')).toBe('true')
  })
})
