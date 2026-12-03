import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

const BAD_TABLE = '| a | b |\n|---|---|\n| longo demais aqui | x |\n'
const BAD_CODE = 'const a   =   1\n'

const check = (path: string, content: string) =>
  spawnSync('./node_modules/.bin/biome', ['check', `--stdin-file-path=${path}`], {
    input: content,
    encoding: 'utf8',
  })

describe('o Biome não verifica Markdown', () => {
  it('um .md de docs mal formatado não derruba o lint', () => {
    expect(check('docs/release.md', BAD_TABLE).status).toBe(0)
  })

  it('o README também fica de fora', () => {
    expect(check('README.md', BAD_TABLE).status).toBe(0)
  })

  it('código mal formatado continua derrubando o lint', () => {
    expect(check('src/proxy.ts', BAD_CODE).status).toBe(1)
  })
})
