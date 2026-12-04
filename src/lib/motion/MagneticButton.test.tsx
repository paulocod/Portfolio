import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import MagneticButton from './MagneticButton'

describe('botão magnético no servidor', () => {
  const html = renderToString(
    <MagneticButton>
      <a href="/pt/contato">Contato</a>
    </MagneticButton>,
  )

  it('envolve o filho em dois spans, e o filho continua sendo o link', () => {
    expect(html).toBe(
      '<span class="magnetic"><span class="magnetic__inner"><a href="/pt/contato">Contato</a></span></span>',
    )
  })

  it('nasce parado: sem fase e sem deslocamento', () => {
    expect(html).not.toMatch(/data-phase|style=/)
  })
})

describe('módulo', () => {
  const source = readFileSync('src/lib/motion/MagneticButton.tsx', 'utf8')

  it('é de cliente e não usa biblioteca de animação', () => {
    expect(source.startsWith("'use client'")).toBe(true)
    expect(source).not.toMatch(/gsap|framer-motion/)
  })

  it('liga só com ponteiro fino e sem reduzir movimento, pela regra testada', () => {
    expect(source).toContain('pointerMotionEnabled(')
    expect(source).toContain("'(pointer: fine)'")
  })

  it('escuta o ponteiro na janela, solta ao sair dela e limpa ao desmontar', () => {
    expect(source).toMatch(/window\.addEventListener\('pointermove',\s*\w+\.onPointerMove/)
    expect(source).toMatch(/window\.removeEventListener\('pointermove',\s*\w+\.onPointerMove/)
    expect(source).toMatch(/addEventListener\('pointerleave',\s*\w+\.release/)
    expect(source).toMatch(/removeEventListener\('pointerleave',\s*\w+\.release/)
    expect(source).toMatch(/\w+\.reset\(\)/)
  })
})
