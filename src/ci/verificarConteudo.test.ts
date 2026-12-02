import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  findMarkers,
  scanContent,
  shouldEnforce,
  shouldRun,
  verifyContent,
} from '../../scripts/verificar-conteudo-checks.mjs'

let root: string

const write = (path: string, text: string) => {
  const full = join(root, path)
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, text)
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'conteudo-'))
})

describe('findMarkers', () => {
  it('acha os marcadores conhecidos e qualquer rótulo em maiúsculas entre colchetes', () => {
    expect(
      findMarkers(
        'de [AAAA] a [AAAA], [MÉTRICA] e [METRIC], [PLACEHOLDER], [NOME DA EMPRESA], [TODO], [N]%',
      ),
    ).toEqual([
      '[AAAA]',
      '[AAAA]',
      '[MÉTRICA]',
      '[METRIC]',
      '[PLACEHOLDER]',
      '[NOME DA EMPRESA]',
      '[TODO]',
      '[N]',
    ])
  })

  it('acha os rótulos de empresa de exemplo em qualquer arquivo', () => {
    expect(
      findMarkers('[Empresa atual] [Current company] [Empresa] [Company] [Empresa anterior]'),
    ).toEqual([
      '[Empresa atual]',
      '[Current company]',
      '[Empresa]',
      '[Company]',
      '[Empresa anterior]',
    ])
  })

  it('fora dos dados não confunde texto comum com marcador', () => {
    expect(
      findMarkers(
        '[link](https://x.dev) [x] [AB] items[0] [Aws] ["a"] [1, 2] [UM RÓTULO LONGO DEMAIS]',
      ),
    ).toEqual([])
  })

  it('nos dados, qualquer colchete curto dentro de string conta, menos link e nota numérica', () => {
    const source = [
      "const a = ['react', 'bash']",
      'const b = items[0]',
      "const c = '[Resultado em uma linha.] e [x]'",
      'const d = "ver [o guia](https://x.dev) e a nota [1]"',
      'const e = `[Ano]`',
      "const f = '[Responsabilidade de exemplo, em uma linha só.]'",
    ].join('\n')
    expect(findMarkers(source, { data: true })).toEqual([
      '[Resultado em uma linha.]',
      '[x]',
      '[Ano]',
    ])
  })

  it('em JSON de mensagens, idem', () => {
    expect(
      findMarkers('{"a": "[Nome]", "b": "[guia](https://x.dev)", "c": "nota [2]"}', { data: true }),
    ).toEqual(['[Nome]'])
  })

  it('não conta duas vezes o marcador que casa em mais de uma regra', () => {
    expect(findMarkers("'[AAAA] [Empresa]'", { data: true })).toEqual(['[AAAA]', '[Empresa]'])
  })
})

describe('scanContent', () => {
  it('varre src/content, content e src/messages e agrupa por arquivo com contagem', () => {
    write('src/content/data/roles.ts', "period: '[AAAA] a [AAAA]'")
    write('content/journal/post.pt.mdx', 'ganho de [MÉTRICA]')
    write('src/messages/en/Home.json', '{"a": "[PLACEHOLDER]"}')
    write('src/messages/pt/Home.json', '{"a": "pronto"}')
    write('src/outro/data.ts', "'[AAAA]'")
    expect(scanContent(root)).toEqual([
      { file: 'content/journal/post.pt.mdx', counts: { '[MÉTRICA]': 1 }, total: 1 },
      { file: 'src/content/data/roles.ts', counts: { '[AAAA]': 2 }, total: 2 },
      { file: 'src/messages/en/Home.json', counts: { '[PLACEHOLDER]': 1 }, total: 1 },
    ])
  })

  it('no MDX só contam a lista conhecida e os rótulos em maiúsculas', () => {
    write(
      'content/journal/post.pt.mdx',
      'Veja [o guia](https://x.dev), a lista [x] feita e [Aws], com ganho de [MÉTRICA].',
    )
    write('src/content/data/roles.ts', "headline: '[o guia](https://x.dev) [x] [Empresa]'")
    expect(scanContent(root)).toEqual([
      { file: 'content/journal/post.pt.mdx', counts: { '[MÉTRICA]': 1 }, total: 1 },
      { file: 'src/content/data/roles.ts', counts: { '[x]': 1, '[Empresa]': 1 }, total: 2 },
    ])
  })

  it('ignora testes e fixtures de teste', () => {
    write('src/content/roles.test.ts', "'[AAAA]'")
    write('src/content/roles.spec.ts', "'[AAAA]'")
    write('src/content/__tests__/a.ts', "'[AAAA]'")
    write('content/fixtures/post.mdx', '[MÉTRICA]')
    write('src/messages/__fixtures__/x.json', '"[METRIC]"')
    expect(scanContent(root)).toEqual([])
  })

  it('funciona quando um dos diretórios não existe', () => {
    write('src/messages/pt/Home.json', '{"a": "[METRIC]"}')
    expect(scanContent(root)).toHaveLength(1)
  })
})

describe('conteúdo real do repositório', () => {
  const real = scanContent(process.cwd())
  const count = (marker: string) =>
    real.reduce(
      (sum, finding) => sum + ((finding.counts as Record<string, number>)[marker] ?? 0),
      0,
    )

  it('acha os marcadores de exemplo que estão nos dados hoje', () => {
    expect(count('[AAAA]')).toBeGreaterThanOrEqual(17)
    expect(count('[N]')).toBeGreaterThanOrEqual(2)
    expect(count('[MÉTRICA]')).toBeGreaterThanOrEqual(2)
    expect(count('[METRIC]')).toBeGreaterThanOrEqual(2)
    expect(count('[Empresa atual]')).toBeGreaterThanOrEqual(1)
    expect(count('[Current company]')).toBeGreaterThanOrEqual(1)
    expect(count('[Empresa]')).toBeGreaterThanOrEqual(3)
    expect(count('[Company]')).toBeGreaterThanOrEqual(3)
    expect(real.map((finding) => finding.file)).toEqual(
      expect.arrayContaining(['src/content/data/projects.ts', 'src/content/data/roles.ts']),
    )
  })
})

describe('quando roda e quando barra', () => {
  it.each([
    [{}, false],
    [{ VERCEL_ENV: 'preview' }, false],
    [{ VERCEL_ENV: 'production' }, true],
    [{ CONTENT_FINAL: '1' }, true],
    [{ CONTENT_FINAL: 'true' }, true],
    [{ CONTENT_FINAL: '0' }, false],
  ])('shouldRun(%o) é %s', (env, expected) => {
    expect(shouldRun(env)).toBe(expected)
  })

  it.each([
    [{}, false],
    [{ VERCEL_ENV: 'production' }, false],
    [{ CONTENT_FINAL: '1' }, true],
    [{ CONTENT_FINAL: 'true' }, true],
    [{ CONTENT_FINAL: 'TRUE' }, true],
    [{ CONTENT_FINAL: 'false' }, false],
    [{ CONTENT_FINAL: '' }, false],
  ])('shouldEnforce(%o) é %s', (env, expected) => {
    expect(shouldEnforce(env)).toBe(expected)
  })
})

describe('verifyContent', () => {
  beforeEach(() => {
    write('src/content/data/projects.ts', "'[AAAA]' '[AAAA]' '[MÉTRICA]'")
    write('src/messages/en/Home.json', '"[METRIC]"')
  })

  it('fora da produção e sem CONTENT_FINAL não faz nada', () => {
    expect(verifyContent({ root, env: { VERCEL_ENV: 'preview' } })).toEqual({
      exitCode: 0,
      output: '',
    })
  })

  it('no build de produção sem CONTENT_FINAL só avisa, com a lista por arquivo', () => {
    const { exitCode, output } = verifyContent({ root, env: { VERCEL_ENV: 'production' } })
    expect(exitCode).toBe(0)
    expect(output).toContain('4 marcadores em 2 arquivos')
    expect(output).toContain('src/content/data/projects.ts: 3 ([AAAA] 2, [MÉTRICA] 1)')
    expect(output).toContain('src/messages/en/Home.json: 1 ([METRIC] 1)')
    expect(output).toMatch(/aviso/i)
  })

  it('com CONTENT_FINAL ligado termina com 1', () => {
    const { exitCode, output } = verifyContent({ root, env: { CONTENT_FINAL: '1' } })
    expect(exitCode).toBe(1)
    expect(output).toContain('CONTENT_FINAL')
    expect(output).toContain('src/content/data/projects.ts: 3')
  })

  it('com CONTENT_FINAL ligado e conteúdo limpo termina com 0', () => {
    const clean = mkdtempSync(join(tmpdir(), 'conteudo-limpo-'))
    mkdirSync(join(clean, 'src/content'), { recursive: true })
    writeFileSync(join(clean, 'src/content/a.ts'), "'pronto'")
    const { exitCode, output } = verifyContent({ root: clean, env: { CONTENT_FINAL: 'true' } })
    expect(exitCode).toBe(0)
    expect(output).toMatch(/sem conteúdo de exemplo/i)
  })
})

describe('ligação no build', () => {
  it('o prebuild roda a verificação e o build continua next build', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
    expect(pkg.scripts.prebuild).toBe(
      'node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --disable-warning=ExperimentalWarning scripts/verificar-conteudo.mjs',
    )
    expect(pkg.scripts.build).toBe('next build')
  })

  it('a Vercel builda pelo npm run build, que dispara o prebuild', () => {
    const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'))
    expect(vercel.buildCommand).toBe('npm run build')
  })
})
