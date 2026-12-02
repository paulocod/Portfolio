import { describe, expect, it } from 'vitest'
import { shouldCloseOnBodyClick } from './bodyClick'

const element = (insideOf: string[] = []) => ({
  closest: (selector: string) =>
    selector
      .split(',')
      .map((part) => part.trim())
      .some((part) => insideOf.includes(part))
      ? {}
      : null,
})

describe('clique no corpo aberto do cargo', () => {
  it('fecha quando o clique cai em texto comum, sem seleção', () => {
    expect(shouldCloseOnBodyClick(element(), '')).toBe(true)
  })

  it.each([
    'a',
    'button',
    'input',
    'select',
    'textarea',
    'label',
    'summary',
    'video',
    'audio',
    '[role="button"]',
    '[contenteditable]',
  ])('não fecha quando o clique cai dentro de %s', (tag) => {
    expect(shouldCloseOnBodyClick(element([tag]), '')).toBe(false)
  })

  it('não fecha quando há texto selecionado', () => {
    expect(shouldCloseOnBodyClick(element(), 'Kubernetes')).toBe(false)
  })

  it('ignora seleção só de espaços', () => {
    expect(shouldCloseOnBodyClick(element(), '  \n')).toBe(true)
  })

  it('não fecha sem alvo', () => {
    expect(shouldCloseOnBodyClick(null, '')).toBe(false)
  })
})
