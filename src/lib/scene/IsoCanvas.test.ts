import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const source = readFileSync('src/lib/scene/IsoCanvas.tsx', 'utf8')

describe('câmera do canvas', () => {
  it('sobe com a elevação do ponteiro: o alvo e a câmera sobem juntos, em pixels do SVG', () => {
    expect(source).toMatch(
      /addScaledVector\(UP,\s*orbitRef\.current\.lift\s*\*\s*WORLD_PER_SVG_PX\)/,
    )
  })

  it('olha para o alvo elevado, e não para o centro fixo, para a câmera não inclinar além dos 8 graus', () => {
    expect(source).toContain('camera.lookAt(scratch.target)')
    expect(source).not.toContain('camera.lookAt(TARGET)')
  })

  it('o repouso tem elevação zero', () => {
    expect(source).toMatch(/const REST: Orbit = \{ yaw: 0, pitch: 0, lift: 0 \}/)
  })

  it('só o IsoCanvas desenha: o orbit do ponteiro e a entrada vêm dos módulos testados', () => {
    expect(source).toContain("from './orbit'")
    expect(source).toContain("from './intro'")
    expect(source).not.toMatch(/gsap|framer-motion/)
  })

  it('quando o contexto WebGL se perde o SVG volta, e quando volta a cena redesenha', () => {
    expect(source).toMatch(/addEventListener\('webglcontextlost',\s*\w+\)/)
    expect(source).toMatch(/removeEventListener\('webglcontextlost',\s*\w+\)/)
    expect(source).toMatch(/addEventListener\('webglcontextrestored',\s*\w+\)/)
    expect(source).toMatch(/removeEventListener\('webglcontextrestored',\s*\w+\)/)
    const lost = /const lost = \(event: Event\) => \{([\s\S]*?)\n\s*\}/.exec(source)?.[1] ?? ''
    expect(lost).toContain('event.preventDefault()')
    expect(lost).toContain('appearRef.current(0)')
    const restored = /const restored = \(\) => \{([\s\S]*?)\n\s*\}/.exec(source)?.[1] ?? ''
    expect(restored).toContain('lastAppear.current = -1')
    expect(restored).toContain('invalidate()')
  })

  it('a entrada começa no primeiro quadro, segue pedindo quadros até 800 ms e avisa o appear', () => {
    expect(source).toContain('startedAt.current ??= now')
    expect(source).toMatch(/if \(intro && elapsed < INTRO_MS\) invalidate\(\)/)
    expect(source).toMatch(/appearRef\.current\(progress\.appear\)/)
    expect(source).toContain('introAt(elapsed)')
  })

  it('o ponteiro só mexe na cena quando ela está na janela', () => {
    expect(source).toContain('isStageVisible(')
    expect(source).toMatch(/if \(!isStageVisible\(rect, window\.innerHeight\)\) return/)
  })
})
