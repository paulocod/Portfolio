import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Wireframe from './Wireframe'
import { edgesPath, STATIC_ANGLE } from './wireframe'

const source = readFileSync('src/components/wireframe/Wireframe.tsx', 'utf8')

describe('wireframe no servidor', () => {
  const html = renderToString(<Wireframe />)

  it('já vem desenhado e parado no ângulo fixo, sem depender de script', () => {
    expect(html).toContain(`d="${edgesPath(STATIC_ANGLE)}"`)
  })

  it('não entra na ordem de Tab: o svg tem tabindex -1', () => {
    expect(html).toMatch(/<svg[^>]*tabindex="-1"/i)
  })

  it('é decorativo para leitores de tela', () => {
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/)
    expect(html).toContain('focusable="false"')
    expect(html).toContain('viewBox="0 0 96 96"')
    expect(html).not.toContain('<title')
  })
})

describe('animação', () => {
  it('não anima com reduzir movimento', () => {
    expect(source).toContain('useReducedMotion()')
    expect(source).toMatch(/if \(reducedMotion[^)]*\) return/)
  })

  it('só roda enquanto está na janela e para quando sai', () => {
    expect(source).toContain('new IntersectionObserver(')
    expect(source).toContain('observer.disconnect()')
    expect(source).toContain('cancelAnimationFrame(')
  })

  it('acelera com o ponteiro ou o foco no card e volta ao soltar', () => {
    for (const type of ['pointerenter', 'pointerleave', 'focusin', 'focusout']) {
      expect(source).toContain(`addEventListener('${type}'`)
      expect(source).toContain(`removeEventListener('${type}'`)
    }
    expect(source).toContain("closest('.project-card, .post-card__link, .post-feature__link')")
    expect(source).toContain('HOVER_DEG_PER_S')
    expect(source).toContain('IDLE_DEG_PER_S')
  })

  it('atualiza o desenho direto no elemento, sem render do React por quadro', () => {
    expect(source).toContain("setAttribute('d', edgesPath(angle))")
    expect(source).not.toContain('useState')
  })

  it('ao parar, o cubo volta ao desenho fixo, também quando reduzir movimento liga com a página aberta', () => {
    expect(source).toMatch(/setAttribute\('d', edgesPath\(STATIC_ANGLE\)\)/)
    const cleanup = source.slice(source.indexOf('return () => {'))
    expect(cleanup).toContain("path.setAttribute('d', edgesPath(STATIC_ANGLE))")
  })

  it('só desacelera quando o card não tem mais ponteiro nem foco', () => {
    expect(source).toContain("card.matches(':hover, :focus-visible')")
  })

  it('limita o tempo de um quadro, para voltar de uma aba parada sem salto', () => {
    expect(source).toContain('const MAX_FRAME_S = 0.1')
    expect(source).toMatch(/Math\.min\(\(now - last\) \/ 1000, MAX_FRAME_S\)/)
  })
})
