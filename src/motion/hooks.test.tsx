import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { useMedia, useReducedMotion, useScenePlan } from './hooks'

const Plan = ({ override }: { override?: 'full' | 'lite' | 'static' | 'auto' }) => (
  <p>{useScenePlan(override)}</p>
)
const Reduced = () => <p>{String(useReducedMotion())}</p>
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

describe('override do plano', () => {
  it.each(['full', 'lite', 'static'] as const)('devolve %s sem consultar o ambiente', (plan) => {
    expect(text(renderToString(<Plan override={plan} />))).toBe(plan)
  })
})

describe('fronteira cliente', () => {
  it('o módulo é de cliente', () => {
    expect(readFileSync('src/motion/hooks.ts', 'utf8').startsWith("'use client'")).toBe(true)
  })
})
