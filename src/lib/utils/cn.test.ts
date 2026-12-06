import { describe, expect, it } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('junta classes e ignora valores vazios', () => {
    expect(cn('flex', false, undefined, null, ['gap-3'], { 'p-3': true, 'm-3': false })).toBe(
      'flex gap-3 p-3',
    )
  })

  it('a última classe do mesmo grupo vence', () => {
    expect(cn('p-3', 'p-5')).toBe('p-5')
    expect(cn('bg-surface', 'bg-elevated')).toBe('bg-elevated')
  })

  it('tamanho de texto do tema e cor de texto não se anulam', () => {
    expect(cn('text-h1', 'text-text')).toBe('text-h1 text-text')
    expect(cn('text-text', 'text-label')).toBe('text-text text-label')
  })

  it('dois tamanhos de texto do tema se anulam', () => {
    expect(cn('text-h1', 'text-label')).toBe('text-label')
  })

  it('espessura de borda do tema e cor de borda não se anulam', () => {
    expect(cn('border-bw', 'border-border')).toBe('border-bw border-border')
    expect(cn('border-0', 'border-bw')).toBe('border-bw')
    expect(cn('disabled:border-bw', 'disabled:border-border')).toBe(
      'disabled:border-bw disabled:border-border',
    )
  })

  it('espessura de borda por lado e cor de borda não se anulam', () => {
    expect(cn('border-t-bw', 'border-divider')).toBe('border-t-bw border-divider')
    expect(cn('border-r-bw', 'border-divider')).toBe('border-r-bw border-divider')
    expect(cn('border-b-0', 'border-b-bw')).toBe('border-b-bw')
  })

  it('sombra do tema e cor de sombra não se anulam', () => {
    expect(cn('shadow-2', 'shadow-shadow')).toBe('shadow-2 shadow-shadow')
    expect(cn('shadow-2', 'shadow-3')).toBe('shadow-3')
  })
})
