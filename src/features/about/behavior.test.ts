import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(path, 'utf8')

describe('AboutLayers', () => {
  const source = read('src/features/about/AboutLayers.tsx')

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

  it('grava as duas variáveis dos planos, com o vertical já somado e limitado, e as remove ao sair', () => {
    for (const name of ['--layer-x', '--layer-y']) {
      expect(source).toMatch(new RegExp(`style\\.setProperty\\(\\s*'${name}'`))
      expect(source).toContain(`'${name}'`)
    }
    expect(source).not.toContain('--layer-scroll')
    expect(source).toContain('layerShiftY(y, scrollProgress(')
    expect(source).toContain('for (const name of VARIABLES) element.style.removeProperty(name)')
    expect(source).toContain("const VARIABLES = ['--layer-x', '--layer-y'] as const")
  })

  it('só trabalha enquanto o cabeçalho está na janela', () => {
    expect(source).toContain('isStageVisible(')
    expect(source).not.toContain('tabIndex')
  })
})

describe('rota /sobre', () => {
  const path = 'src/app/[locale]/sobre/page.tsx'

  it('existe, é de servidor e declara os alternates do idioma', () => {
    expect(existsSync(path)).toBe(true)
    const page = read(path)
    expect(page).not.toContain("'use client'")
    expect(page).toContain("from '@/features/about/AboutPage'")
    expect(page).toContain("localizedMetadata(params, '/sobre', { key: 'about' })")
    expect(page).toContain('<AboutPage />')
  })
})

describe('AboutNav', () => {
  const source = read('src/features/about/AboutNav.tsx')

  it('acompanha a seção pela mesma regra do índice do estudo de caso, sem bloquear a rolagem', () => {
    expect(source).toContain("from '../../lib/spy/spy'")
    expect(source).toMatch(/addEventListener\('scroll',\s*schedule,\s*\{\s*passive:\s*true\s*\}\)/)
    expect(source).toContain("removeEventListener('scroll', schedule)")
    expect(source).toContain("aria-current={active === item.id ? 'location' : undefined}")
  })
})

describe('deslocamento de âncora no índice', () => {
  it('a Sobre passa o deslocamento real da âncora, lido do scroll-padding e do scroll-margin', () => {
    const source = read('src/features/about/AboutNav.tsx')
    expect(source).toContain('activeSection(tops, window.innerHeight, atBottom, offset)')
    expect(source).toContain('scrollPaddingTop')
    expect(source).toContain('scrollMarginTop')
  })

  it('o estudo de caso passa o mesmo deslocamento, lido do CSS computado', () => {
    const source = read('src/features/case/CaseNav.tsx')
    expect(source).toContain('activeSection(tops, window.innerHeight, atBottom, offset)')
    expect(source).toContain('getComputedStyle(document.documentElement).scrollPaddingTop')
    expect(source).toContain('getComputedStyle(first).scrollMarginTop')
  })
})
