import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { thirdPartyActionsByTag } from './actionPins'

const workflow = (...uses: string[]) =>
  `jobs:\n  a:\n    steps:\n${uses.map((use) => `      - uses: ${use}`).join('\n')}\n`

describe('pinagem das actions', () => {
  it('aceita por tag as actions de actions/*', () => {
    expect(
      thirdPartyActionsByTag(
        workflow('actions/checkout@v7', 'actions/dependency-review-action@v5'),
      ),
    ).toEqual([])
  })

  it('aponta action de terceiro referenciada por tag', () => {
    expect(thirdPartyActionsByTag(workflow('peaceiris/actions-gh-pages@v4'))).toEqual([
      'peaceiris/actions-gh-pages@v4',
    ])
  })

  it('aponta action de terceiro referenciada por branch', () => {
    expect(thirdPartyActionsByTag(workflow('peaceiris/actions-gh-pages@main'))).toEqual([
      'peaceiris/actions-gh-pages@main',
    ])
  })

  it('aceita action de terceiro fixada por SHA de 40 caracteres', () => {
    const sha = 'a'.repeat(40)
    expect(thirdPartyActionsByTag(workflow(`peaceiris/actions-gh-pages@${sha}`))).toEqual([])
  })

  it('recusa SHA abreviado', () => {
    expect(thirdPartyActionsByTag(workflow('peaceiris/actions-gh-pages@a1b2c3d'))).toEqual([
      'peaceiris/actions-gh-pages@a1b2c3d',
    ])
  })

  it('não confunde um dono parecido com actions/*', () => {
    expect(thirdPartyActionsByTag(workflow('actions-fake/checkout@v7'))).toEqual([
      'actions-fake/checkout@v7',
    ])
  })

  it('ignora action local e passo sem uses', () => {
    expect(
      thirdPartyActionsByTag(
        `jobs:\n  a:\n    steps:\n      - uses: ./.github/actions/local\n      - run: echo ok\n`,
      ),
    ).toEqual([])
  })

  it('olha também as actions reutilizáveis de jobs', () => {
    expect(
      thirdPartyActionsByTag('jobs:\n  a:\n    uses: dono/repo/.github/workflows/x.yml@v1\n'),
    ).toEqual(['dono/repo/.github/workflows/x.yml@v1'])
  })

  it('nenhum workflow do repositório usa action de terceiro por tag', () => {
    const dir = '.github/workflows'
    const found = readdirSync(dir)
      .filter((file) => /\.ya?ml$/.test(file))
      .flatMap((file) =>
        thirdPartyActionsByTag(readFileSync(`${dir}/${file}`, 'utf8')).map(
          (use) => `${file}: ${use}`,
        ),
      )

    expect(found).toEqual([])
  })
})
