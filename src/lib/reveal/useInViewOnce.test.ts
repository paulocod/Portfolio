import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('hook de entrada na tela', () => {
  const hook = readFileSync('src/lib/reveal/useInViewOnce.ts', 'utf8')

  it('é de cliente e delega a observação ao módulo testado', () => {
    expect(hook.startsWith("'use client'")).toBe(true)
    expect(hook).toContain("from './observeOnce'")
    expect(hook).not.toContain('new IntersectionObserver')
  })
})
