import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const PATH = 'src/lib/motion/list-swap.css'
const css = existsSync(PATH) ? readFileSync(PATH, 'utf8') : ''
const projects = readFileSync('src/features/projects/ProjectsPage.tsx', 'utf8')
const journal = readFileSync('src/features/journal/JournalPage.tsx', 'utf8')

const ALLOWED = 'html:not([data-motion="reduced"])'
const PROJECTS = `${ALLOWED} .projects__band:target + .projects__body`
const JOURNAL = `${ALLOWED} .journal__filters:target ~ *`

const gated = (): string => {
  const start = css.indexOf('@media (prefers-reduced-motion: no-preference)')
  if (start === -1) return ''
  let depth = 0
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    if (css[i] === '{') depth++
    if (css[i] === '}' && --depth === 0) return css.slice(start, i + 1)
  }
  return ''
}

const bodyOf = (source: string, selector: string): string =>
  [...source.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
    .filter(([, raw]) =>
      raw
        .split(',')
        .map((part) => part.replace(/\s+/g, ' ').trim())
        .includes(selector),
    )
    .map(([, , body]) => body)
    .join('\n')

describe('fade curto ao trocar vista, filtrar e buscar em Projetos e Journal', () => {
  it.each([PROJECTS, JOURNAL])(
    '%s entra com fade de 160 ms ease-out, só depois de enviar o formulário',
    (selector) => {
      expect(bodyOf(gated(), selector)).toMatch(/animation:\s*list-swap-in 160ms ease-out/)
    },
  )

  it('o fade mexe só em opacidade, sem deslocamento', () => {
    const keyframes = /@keyframes list-swap-in\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? ''
    expect(keyframes).toMatch(/opacity:\s*0/)
    expect([...keyframes.matchAll(/([a-z-]+)\s*:/g)].map(([, property]) => property)).toEqual([
      'opacity',
    ])
  })

  it('fora do bloco de movimento permitido não há animação: troca instantânea com reduzir movimento ou pausa', () => {
    const outside = css.replace(gated(), '').replace(/@keyframes[\s\S]*?\n\}/, '')
    expect(outside).not.toMatch(/animation/)
  })

  it('o alvo do fade é a âncora que os formulários usam, ausente no primeiro carregamento', () => {
    expect(projects).toMatch(
      /action = `\$\{localizedHref\(locale, '\/projetos'\)\}#\$\{FILTERS_ID\}`/,
    )
    expect(projects).toMatch(/id=\{FILTERS_ID\} className="projects__band"/)
    expect(journal).toMatch(
      /action=\{`\$\{localizedHref\(locale, '\/journal'\)\}#\$\{FILTERS_ID\}`\}/,
    )
    expect(journal).toMatch(/id=\{FILTERS_ID\}\s+className="journal__filters"/)
  })

  it('as duas páginas carregam a folha', () => {
    expect(projects).toContain("import '../../lib/motion/list-swap.css'")
    expect(journal).toContain("import '../../lib/motion/list-swap.css'")
  })
})
