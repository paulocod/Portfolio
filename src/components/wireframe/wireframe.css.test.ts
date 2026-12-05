import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('src/components/wireframe/wireframe.css', 'utf8')

const bodyOf = (selector: string): string =>
  [...css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter((match) =>
      match[1].split(',').some((part) => part.replace(/\s+/g, ' ').trim() === selector),
    )
    .map((match) => match[2])
    .join('\n')

describe('wireframe', () => {
  it('desenha só as arestas, com traço de 2 px que não escala, na cor do texto', () => {
    const path = bodyOf('.wireframe path')
    expect(path).toContain('fill: none')
    expect(path).toContain('stroke: currentColor')
    expect(path).toContain('stroke-width: 2px')
    expect(path).toContain('vector-effect: non-scaling-stroke')
    expect(bodyOf('.wireframe')).toContain('color: var(--text)')
    expect(bodyOf('.wireframe')).toContain('flex: none')
  })

  it('o componente importa o próprio CSS, para qualquer página que o use', () => {
    const source = readFileSync('src/components/wireframe/Wireframe.tsx', 'utf8')
    expect(source).toContain("import './wireframe.css'")
  })

  it('só usa cores dos tokens', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/)
  })
})
