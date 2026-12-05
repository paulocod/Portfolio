import { readdirSync, readFileSync, statSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import IsoScene from './IsoScene'

const LABEL = 'Cena isométrica: computador, torre e cassete'

describe('cena no servidor, plano automático', () => {
  const html = renderToString(<IsoScene label={LABEL} />)

  it('renderiza o palco com o SVG, que é o plano estático', () => {
    expect(html).toContain('class="iso-stage"')
    expect(html).toContain('data-plan="static"')
    expect(html).toContain(`aria-label="${LABEL}"`)
    expect(html).toMatch(/<svg[^>]*role="img"/)
  })

  it('não monta o canvas nem pede o código dele', () => {
    expect(html).not.toContain('iso-stage__canvas')
    expect(html).not.toContain('<canvas')
  })

  it('o SVG vem sem estilo em linha, então fica totalmente visível sem JavaScript', () => {
    expect(html).not.toMatch(/style=/)
    expect(html).not.toContain('--iso-appear')
  })
})

describe('cena com plano forçado', () => {
  it.each(['full', 'lite'] as const)(
    'com o plano %s reserva o lugar do canvas e mantém o SVG',
    (plan) => {
      const html = renderToString(<IsoScene label={LABEL} plan={plan} />)
      expect(html).toContain(`data-plan="${plan}"`)
      expect(html).toMatch(
        /class="iso-stage__canvas"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*class="iso-stage__canvas"/,
      )
      expect(html).toMatch(/<svg[^>]*role="img"/)
    },
  )

  it('com o plano static não há canvas, mesmo forçado', () => {
    const html = renderToString(<IsoScene label={LABEL} plan="static" />)
    expect(html).not.toContain('iso-stage__canvas')
  })
})

describe('carregamento sob demanda', () => {
  const source = readFileSync('src/lib/scene/IsoScene.tsx', 'utf8')

  it('o canvas vem de um import dinâmico, só no cliente', () => {
    expect(source).toMatch(/dynamic\(\s*\(\)\s*=>\s*import\('\.\/IsoCanvas'\)/)
    expect(source).toMatch(/ssr:\s*false/)
  })

  it('só o IsoCanvas importa three e react-three, em todo o src: o resto do site fica leve', () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((entry) => {
        const path = `${dir}/${entry}`
        return statSync(path).isDirectory() ? walk(path) : [path]
      })
    const heavy = walk('src').filter(
      (path) =>
        /\.tsx?$/.test(path) &&
        !/\.test\./.test(path) &&
        /from 'three'|from '@react-three\/|import 'three'/.test(readFileSync(path, 'utf8')),
    )
    expect(heavy).toEqual(['src/lib/scene/IsoCanvas.tsx'])
  })

  it('o palco é de cliente, ouve o plano da cena e não usa GSAP', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).toContain('useScenePlan(')
    expect(source).not.toMatch(/gsap|framer-motion/)
  })

  it('o SVG de fallback fica sempre no palco, para a falha do canvas não deixar vazio', () => {
    expect(source).toContain('<IsoFallback')
    expect(source).not.toMatch(/\?\s*<IsoFallback|&&\s*<IsoFallback/)
  })

  it('o valor appear vai para o palco por propriedade CSS, que faz a troca cruzada', () => {
    expect(source).toContain("setProperty('--iso-appear'")
  })

  it('se o plano vira static com a página aberta, o appear volta a zero e o SVG reaparece', () => {
    expect(source).toMatch(
      /useEffect\(\(\)\s*=>\s*\{\s*if \(resolved === 'static'\) setAppear\(0\)/,
    )
  })

  it('uma falha do canvas devolve o SVG: o appear volta a zero', () => {
    expect(source).toMatch(/onError=\{[^}]*setAppear\(0\)/s)
  })
})
