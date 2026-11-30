import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const source = readFileSync('src/scene/IsoCanvas.tsx', 'utf8')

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
})
