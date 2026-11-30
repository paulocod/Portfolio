import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { headers, staticAssetCache, staticAssetPaths } from '../../headers.config.mjs'

interface Rule {
  source: string
  headers: { key: string; value: string }[]
}

const rules = (await headers()) as Rule[]
const cacheRules = rules.filter((rule) =>
  rule.headers.some((header) => header.key === 'Cache-Control'),
)

describe('regras de cabeçalho', () => {
  it('o Referrer-Policy continua valendo para todas as rotas', () => {
    const rule = rules.find((item) => item.source === '/(.*)')
    expect(rule?.headers).toContainEqual({
      key: 'Referrer-Policy',
      value: 'origin-when-cross-origin',
    })
  })

  it('nenhuma regra que vale para todas as rotas define Cache-Control', () => {
    const catchAll = rules.filter((rule) =>
      ['/(.*)', '/:path*', '/:path(.*)'].includes(rule.source),
    )
    for (const rule of catchAll) {
      expect(rule.headers.map((header) => header.key)).not.toContain('Cache-Control')
    }
  })

  it('só arquivos estáticos sem hash no nome recebem Cache-Control', () => {
    expect(cacheRules.map((rule) => rule.source)).toEqual(staticAssetPaths)
    expect([...staticAssetPaths].sort()).toEqual(['/icons/:path*', '/imgs/:path*'])
  })

  it('cada caminho com cache é uma pasta que existe em public/', () => {
    for (const source of staticAssetPaths) {
      const folder = source.split('/')[1]
      expect(existsSync(`public/${folder}`), folder).toBe(true)
    }
  })

  it('o cache é de um dia, com revalidação, e nunca immutable', () => {
    expect(staticAssetCache).toContain('max-age=86400')
    expect(staticAssetCache).toContain('stale-while-revalidate')
    for (const rule of rules) {
      for (const header of rule.headers) expect(header.value).not.toContain('immutable')
    }
  })

  it('os currículos e o manifest não entram no cache longo', () => {
    for (const source of staticAssetPaths) {
      expect(source).not.toMatch(/files|manifest/)
    }
  })
})

describe('next.config.mjs', () => {
  const config = readFileSync('next.config.mjs', 'utf8')

  it('usa as regras do módulo, sem Cache-Control próprio', () => {
    expect(config).toContain("from './headers.config.mjs'")
    expect(config).not.toContain('Cache-Control')
    expect(config).not.toContain('immutable')
  })
})
