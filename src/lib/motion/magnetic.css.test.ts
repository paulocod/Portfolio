import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  MAGNETIC_FOLLOW_EASING,
  MAGNETIC_FOLLOW_MS,
  MAGNETIC_RETURN_EASING,
  MAGNETIC_RETURN_MS,
} from './magnetic'

const css = readFileSync('src/lib/motion/magnetic.css', 'utf8')

const bodyOf = (selector: string, reduced = false): string => {
  const reducedStart = css.indexOf('@media (prefers-reduced-motion: reduce)')
  const found: string[] = []
  for (const match of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    const inReduced = reducedStart !== -1 && (match.index ?? 0) > reducedStart
    if (inReduced !== reduced) continue
    if (match[1].replace(/\s+/g, ' ').trim() === selector) found.push(match[2])
  }
  return found.join('\n')
}

describe('estilos do botão magnético', () => {
  it('o invólucro e o miolo são inline-block, para o botão manter o tamanho no fluxo', () => {
    expect(bodyOf('.magnetic')).toContain('display: inline-block')
    expect(bodyOf('.magnetic__inner')).toContain('display: inline-block')
  })

  it('o miolo promove a camada, porque só ele se move', () => {
    expect(bodyOf('.magnetic__inner')).toContain('will-change: transform')
  })

  it('ao seguir o ponteiro leva 300 ms com a curva de desaceleração', () => {
    expect(bodyOf('.magnetic__inner[data-phase="follow"]')).toContain(
      `transition: transform ${MAGNETIC_FOLLOW_MS}ms ${MAGNETIC_FOLLOW_EASING}`,
    )
  })

  it('ao soltar volta em 400 ms, com a sobra elástica', () => {
    expect(bodyOf('.magnetic__inner[data-phase="release"]')).toContain(
      `transition: transform ${MAGNETIC_RETURN_MS}ms ${MAGNETIC_RETURN_EASING}`,
    )
  })

  it('com reduzir movimento não há transição', () => {
    expect(css).toContain('@media (prefers-reduced-motion: reduce)')
    expect(bodyOf('.magnetic__inner[data-phase]', true)).toContain('transition: none')
  })

  it('não usa !important, cor nem fonte soltas', () => {
    expect(css).not.toContain('!important')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|font-family:/)
  })
})
