import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { useMedia, useMotion, useReducedMotion, useScenePlan } from './hooks'

const Plan = ({ override }: { override?: 'full' | 'lite' | 'static' | 'auto' }) => (
  <p>{useScenePlan(override)}</p>
)
const Reduced = () => <p>{String(useReducedMotion())}</p>
const Motion = () => <p>{JSON.stringify(useMotion().state)}</p>
const Media = () => <p>{String(useMedia('(pointer: coarse)'))}</p>

const text = (html: string) => /^<p[^>]*>(.*)<\/p>$/.exec(html)?.[1] ?? html

describe('render no servidor, sem window', () => {
  it('o ambiente de teste não tem window', () => {
    expect(typeof window).toBe('undefined')
  })

  it('o plano de cena é static', () => {
    expect(text(renderToString(<Plan />))).toBe('static')
  })

  it('o plano static também vale com auto explícito', () => {
    expect(text(renderToString(<Plan override="auto" />))).toBe('static')
  })

  it('reduzir movimento e consultas de mídia começam falsos', () => {
    expect(text(renderToString(<Reduced />))).toBe('false')
    expect(text(renderToString(<Media />))).toBe('false')
  })
})

describe('estado de movimento no servidor', () => {
  it('começa sem pausa e sem preferência do sistema', () => {
    expect(text(renderToString(<Motion />)).replaceAll('&quot;', '"')).toBe(
      '{"system":false,"paused":false,"reduced":false}',
    )
  })
})

describe('override do plano', () => {
  it.each(['full', 'lite', 'static'] as const)('devolve %s sem consultar o ambiente', (plan) => {
    expect(text(renderToString(<Plan override={plan} />))).toBe(plan)
  })
})

describe('movimento reduzido', () => {
  const source = readFileSync('src/lib/motion/hooks.ts', 'utf8')

  it('useReducedMotion lê o estado global, que junta o sistema e a escolha da pessoa', () => {
    expect(source).toContain(
      'export const useReducedMotion = (): boolean => useMotion().state.reduced',
    )
    expect(source).not.toContain("useMedia('(prefers-reduced-motion")
  })

  it('o store ouve as outras abas pela janela', () => {
    expect(source).toMatch(/window\.matchMedia\(SYSTEM_MOTION_QUERY\),\s*window,/)
  })

  it('o armazenamento só é criado no cliente, uma vez', () => {
    expect(source).toContain('(motionStore ??= createMotionStore(')
    expect(source).toContain("typeof window === 'undefined' ? undefined : getMotionStore()")
  })
})

describe('fronteira cliente', () => {
  it('o módulo é de cliente', () => {
    expect(readFileSync('src/lib/motion/hooks.ts', 'utf8').startsWith("'use client'")).toBe(true)
  })
})
