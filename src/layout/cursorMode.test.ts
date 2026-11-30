import { describe, expect, it } from 'vitest'
import { type CursorMode, cursorEnabled, modeFor, resolveCursorMode } from './cursorMode'

type Marked = { getAttribute: (name: string) => string | null }

const target = (rules: Record<string, Marked | null>) => ({
  closest: (selector: string) => rules[selector] ?? null,
})

const marked = (value: string): Marked => ({ getAttribute: () => value })

describe('resolveCursorMode', () => {
  it('reconhece view e link', () => {
    expect(resolveCursorMode('view')).toBe('view')
    expect(resolveCursorMode('link')).toBe('link')
  })

  it.each([null, undefined, '', 'outro', 'VIEW'])('cai no padrão para %s', (value) => {
    expect(resolveCursorMode(value)).toBe('default')
  })
})

describe('modeFor', () => {
  it('sem alvo é o padrão', () => {
    expect(modeFor(null)).toBe('default')
  })

  it('lê o data-cursor do ancestral marcado', () => {
    expect(modeFor(target({ '[data-cursor]': marked('view') }))).toBe('view')
    expect(modeFor(target({ '[data-cursor]': marked('link') }))).toBe('link')
  })

  it('link e botão sem marca crescem como link', () => {
    expect(modeFor(target({ 'a[href], button': marked('') }))).toBe('link')
  })

  it('a marca vence o link comum: o card com um link dentro continua view', () => {
    const modes: CursorMode = modeFor(
      target({ '[data-cursor]': marked('view'), 'a[href], button': marked('') }),
    )
    expect(modes).toBe('view')
  })

  it('texto comum é o padrão', () => {
    expect(modeFor(target({}))).toBe('default')
  })
})

describe('cursorEnabled', () => {
  it('liga só com ponteiro fino e sem pedido de reduzir movimento', () => {
    expect(cursorEnabled({ finePointer: true, reducedMotion: false })).toBe(true)
  })

  it('fica ausente em touch', () => {
    expect(cursorEnabled({ finePointer: false, reducedMotion: false })).toBe(false)
  })

  it('fica ausente com reduzir movimento', () => {
    expect(cursorEnabled({ finePointer: true, reducedMotion: true })).toBe(false)
  })

  it('fica ausente com as duas condições contrárias', () => {
    expect(cursorEnabled({ finePointer: false, reducedMotion: true })).toBe(false)
  })
})
