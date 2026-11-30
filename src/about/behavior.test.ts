import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(path, 'utf8')

describe('AboutLayers', () => {
  const source = read('src/about/AboutLayers.tsx')

  it('só mexe nos planos com movimento permitido, e o ponteiro só com ponteiro fino', () => {
    expect(source).toContain('useReducedMotion()')
    expect(source).toContain("useMedia('(pointer: fine)')")
    expect(source).toContain('if (reducedMotion || !element) return')
  })

  it('ouve ponteiro e scroll sem bloquear, agrupa por quadro e limpa tudo ao sair', () => {
    expect(source).toMatch(
      /addEventListener\('pointermove',\s*onPointer,\s*\{\s*passive:\s*true\s*\}\)/,
    )
    expect(source).toMatch(/addEventListener\('scroll',\s*schedule,\s*\{\s*passive:\s*true\s*\}\)/)
    expect(source).toContain('requestAnimationFrame(update)')
    expect(source).toContain("removeEventListener('pointermove', onPointer)")
    expect(source).toContain("if (finePointer) window.addEventListener('pointermove', onPointer")
    expect(source).toContain("removeEventListener('scroll', schedule)")
    expect(source).toContain('cancelAnimationFrame(frame)')
  })

  it('grava as três variáveis dos planos e as remove ao sair, voltando aos planos fixos', () => {
    for (const name of ['--layer-x', '--layer-y', '--layer-scroll']) {
      expect(source).toContain(`style.setProperty('${name}'`)
      expect(source).toContain(`'${name}'`)
    }
    expect(source).toContain('for (const name of VARIABLES) element.style.removeProperty(name)')
    expect(source).toContain(
      "const VARIABLES = ['--layer-x', '--layer-y', '--layer-scroll'] as const",
    )
  })

  it('só trabalha enquanto o cabeçalho está na janela', () => {
    expect(source).toContain('isStageVisible(')
  })
})

describe('rota /sobre', () => {
  const path = 'src/app/[locale]/sobre/page.tsx'

  it('existe, é de servidor e declara os alternates do idioma', () => {
    expect(existsSync(path)).toBe(true)
    const page = read(path)
    expect(page).not.toContain("'use client'")
    expect(page).toContain("from '@/about/AboutPage'")
    expect(page).toContain("localizedMetadata(params, '/sobre')")
    expect(page).toContain('<AboutPage />')
  })
})
