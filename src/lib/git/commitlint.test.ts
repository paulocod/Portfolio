import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const BIN = join(process.cwd(), 'node_modules', '.bin', 'commitlint')

const lint = (message: string) => {
  const run = spawnSync(BIN, [], { input: message, encoding: 'utf8', cwd: process.cwd() })
  return { ok: run.status === 0, output: `${run.stdout}${run.stderr}` }
}

const DEPENDABOT =
  'chore(deps): bump axe-core from 4.10.2 to 4.14.1 in the minor-e-patch group across 1 directory (#292)'

describe('mensagens aceitas', () => {
  it.each([
    'feat(analytics): eventos de clique com Umami, ligado por variável de ambiente',
    'ci: job do Lighthouse em paralelo',
    'fix(journal): realce de código com temas de alto contraste nos dois temas',
    'feat: Início com maiúscula no começo do assunto',
    'refactor(journal): escape da barra invertida na mesma cadeia do alt e da legenda (#312)',
    'revert: desfaz o cursor VER nos posts',
    'Merge branch "dev" into feat/exemplo',
  ])('%s', (message) => {
    expect(lint(message).ok).toBe(true)
  })

  it('o título longo do Dependabot passa, só com aviso de tamanho', () => {
    expect(DEPENDABOT.length).toBeGreaterThan(100)
    const result = lint(DEPENDABOT)
    expect(result.ok).toBe(true)
    expect(result.output).toMatch(/header must not be longer than 100/)
  })
})

describe('mensagens recusadas', () => {
  it.each([
    ['sem tipo', 'Bump glob and sucrase', /type-empty/],
    ['tipo que não existe', 'wip: algo pela metade', /type-enum/],
    ['assunto vazio', 'feat(journal): ', /subject-empty/],
    ['assunto terminado em ponto', 'fix(journal): corrige o escape.', /subject-full-stop/],
    ['com corpo', 'feat(journal): algo novo\n\nUm parágrafo explicando por quê.', /body-empty/],
    [
      'com Co-Authored-By',
      'feat(journal): algo novo\n\nCo-Authored-By: Alguém <alguem@exemplo.dev>',
      /(body|footer)-empty/,
    ],
    [
      'com a linha de geração automática',
      'feat(journal): algo novo\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)',
      /(body|footer)-empty/,
    ],
  ])('%s', (_, message, rule) => {
    const result = lint(message)
    expect(result.ok).toBe(false)
    expect(result.output).toMatch(rule)
  })
})
