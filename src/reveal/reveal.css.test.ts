import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { HEAD_EASING, HEAD_MS, TITLE_EASING, TITLE_MS, TITLE_STAGGER_MS } from './timing'

const css = readFileSync('src/reveal/reveal.css', 'utf8')

type Rule = { selector: string; body: string; reduced: boolean }

const rules = (): Rule[] => {
  const result: Rule[] = []
  const reducedStart = css.indexOf('@media (prefers-reduced-motion: reduce)')
  for (const match of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    for (const part of match[1].split(',')) {
      const selector = part.replace(/\s+/g, ' ').trim()
      if (selector === 'from' || selector === 'to') continue
      result.push({
        selector,
        body: match[2],
        reduced: reducedStart !== -1 && (match.index ?? 0) > reducedStart,
      })
    }
  }
  return result
}

const bodyOf = (selector: string, reduced = false): string =>
  rules()
    .filter((rule) => rule.selector === selector && rule.reduced === reduced)
    .map((rule) => rule.body)
    .join('\n')

const px = (ms: number) => `${ms}ms`

describe('máscara do título', () => {
  it('cada linha vive dentro de uma máscara que corta o que está abaixo', () => {
    expect(bodyOf('.reveal-title__mask')).toContain('overflow: hidden')
    expect(bodyOf('.reveal-title__line')).toContain('display: block')
  })

  it('a máscara compensa o respiro do corte sem mexer no layout', () => {
    const body = bodyOf('.reveal-title__mask')
    expect(body).toMatch(/padding:\s*0\.08em 0/)
    expect(body).toMatch(/margin:\s*-0\.08em 0/)
  })

  it('armado, a linha espera abaixo da máscara', () => {
    expect(bodyOf('.reveal-title[data-state="armed"] .reveal-title__line')).toContain(
      'transform: translateY(100%)',
    )
  })

  it('ao aparecer, a linha sobe em 500 ms, em ease-out, com 60 ms de intervalo por linha', () => {
    const body = bodyOf('.reveal-title[data-state="shown"] .reveal-title__line')
    expect(body).toContain('transform: none')
    expect(body).toContain(
      `transition: transform ${px(TITLE_MS)} ${TITLE_EASING} calc(var(--i, 0) * ${px(TITLE_STAGGER_MS)})`,
    )
  })
})

describe('seleção e cópia do título', () => {
  it('o texto que só o leitor de tela lê fica fora da seleção, para a cópia não vir duplicada', () => {
    const body = bodyOf('.reveal-title .visually-hidden')
    expect(body).toMatch(/(?<!-)user-select:\s*none/)
    expect(body).toMatch(/-webkit-user-select:\s*none/)
  })
})

describe('cabeçalho de seção', () => {
  it('a linha tem 2 px, cresce da esquerda e usa o token de texto', () => {
    const body = bodyOf('.section-head__line')
    expect(body).toContain('height: 2px')
    expect(body).toContain('transform-origin: left')
    expect(body).toContain('background: var(--text)')
  })

  it('o número usa a fonte mono e o laranja de texto dos tokens', () => {
    const body = bodyOf('.section-head__number')
    expect(body).toContain('font-family: var(--font-mono)')
    expect(body).toContain('color: var(--accent-text)')
  })

  it('antes de aparecer, a linha está recolhida e o número cortado pela direita', () => {
    expect(bodyOf('.js .section-head[data-state="pending"] .section-head__line')).toContain(
      'transform: scaleX(0)',
    )
    expect(bodyOf('.js .section-head[data-state="pending"] .section-head__number')).toContain(
      'clip-path: inset(0 100% 0 0)',
    )
  })

  it('ao aparecer, o número e a linha crescem em 400 ms com a curva do design', () => {
    const line = bodyOf('.section-head[data-state="shown"] .section-head__line')
    const number = bodyOf('.section-head[data-state="shown"] .section-head__number')
    expect(line).toContain(`transition: transform ${px(HEAD_MS)} ${HEAD_EASING}`)
    expect(number).toContain(`transition: clip-path ${px(HEAD_MS)} ${HEAD_EASING}`)
    expect(line).toContain('transform: none')
    expect(number).toContain('clip-path: inset(0 0 0 0)')
  })
})

describe('conteúdo sem JavaScript', () => {
  const hiding = rules().filter(
    (rule) =>
      !rule.reduced &&
      /visibility:\s*hidden|transform:\s*scaleX\(0\)|clip-path:\s*inset\(0 100%|translateY\(100%\)|opacity:\s*0\b/.test(
        rule.body,
      ),
  )

  it('existem regras que escondem o estado inicial', () => {
    expect(hiding.length).toBeGreaterThanOrEqual(3)
  })

  it('o estado inicial só é escondido quando o html tem a classe js', () => {
    const pending = hiding.filter((rule) => rule.selector.includes('[data-state="pending"]'))
    expect(pending.length).toBeGreaterThanOrEqual(3)
    for (const rule of pending) expect(rule.selector, rule.selector).toMatch(/^\.js /)
  })

  it('a linha armada, que só existe depois do JavaScript, é a única escondida sem a classe js', () => {
    const others = hiding.filter((rule) => !rule.selector.includes('[data-state="pending"]'))
    expect(others.map((rule) => rule.selector)).toEqual([
      '.reveal-title[data-state="armed"] .reveal-title__line',
    ])
  })
})

describe('saída de segurança se a hidratação falhar', () => {
  it('o título escondido reaparece sozinho depois de 3 s', () => {
    const body = bodyOf('.js .reveal-title[data-state="pending"]')
    expect(body).toContain('visibility: hidden')
    expect(body).toMatch(/animation:\s*reveal-failsafe-title 0s 3s forwards/)
    expect(css).toMatch(/@keyframes reveal-failsafe-title\s*\{\s*to\s*\{\s*visibility:\s*visible/)
  })

  it('o cabeçalho recolhido se abre sozinho depois de 3 s', () => {
    for (const part of ['line', 'number']) {
      const body = bodyOf(`.js .section-head[data-state="pending"] .section-head__${part}`)
      expect(body, part).toMatch(/animation:\s*reveal-failsafe-head 0s 3s forwards/)
    }
    expect(css).toMatch(
      /@keyframes reveal-failsafe-head\s*\{\s*to\s*\{[^}]*transform:\s*none[^}]*clip-path:\s*inset\(0 0 0 0\)/,
    )
  })
})

describe('reduzir movimento', () => {
  it('existe um bloco de reduzir movimento', () => {
    expect(css).toContain('@media (prefers-reduced-motion: reduce)')
  })

  it('o título aparece pronto desde a primeira pintura, sem esperar o JavaScript', () => {
    const body = bodyOf('.js .reveal-title[data-state="pending"]', true)
    expect(body).toContain('visibility: visible')
    expect(body).toContain('animation: none')
  })

  it('as linhas ficam no lugar e sem transição, em qualquer estado', () => {
    const body = bodyOf('.reveal-title[data-state] .reveal-title__line', true)
    expect(body).toContain('transform: none')
    expect(body).toContain('transition: none')
  })

  it('não usa !important', () => {
    expect(css).not.toContain('!important')
  })

  it('o cabeçalho aparece pronto, sem recolher nem animar', () => {
    for (const part of ['line', 'number']) {
      const body = bodyOf(`.js .section-head[data-state] .section-head__${part}`, true)
      expect(body, part).toContain('transform: none')
      expect(body, part).toContain('clip-path: none')
      expect(body, part).toContain('animation: none')
      expect(body, part).toContain('transition: none')
    }
  })
})

describe('só tokens', () => {
  it('não usa cor, fonte nem espaçamento solto', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/)
    expect(css).not.toMatch(/font-family:(?!\s*var\()/)
  })
})
