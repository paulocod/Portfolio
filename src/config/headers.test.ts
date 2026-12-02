import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  buildCsp,
  cspDirectives,
  cspReportOnly,
  headers,
  staticAssetCache,
  staticAssetPaths,
} from '../../headers.config.mjs'

interface Header {
  key: string
  value: string
}

interface Rule {
  source: string
  headers: Header[]
}

const rules = (await headers()) as Rule[]
const catchAllRule = rules.find((rule) => rule.source === '/(.*)')
const catchAllHeaders = catchAllRule?.headers ?? []
const headerValue = (key: string) => catchAllHeaders.find((header) => header.key === key)?.value
const cacheRules = rules.filter((rule) =>
  rule.headers.some((header) => header.key === 'Cache-Control'),
)

const directivesOf = (policy: string) =>
  new Map(
    policy.split(';').map((part) => {
      const [name, ...sources] = part.trim().split(/\s+/)
      return [name, sources.join(' ')] as const
    }),
  )

describe('cabeçalhos de segurança em todas as rotas', () => {
  it.each([
    ['X-Content-Type-Options', 'nosniff'],
    ['X-Frame-Options', 'DENY'],
    ['Strict-Transport-Security', 'max-age=31536000; includeSubDomains'],
    [
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), accelerometer=(), gyroscope=(), magnetometer=()',
    ],
    ['Referrer-Policy', 'strict-origin-when-cross-origin'],
    ['Cross-Origin-Opener-Policy', 'same-origin'],
  ])('%s vale %s', (key, value) => {
    expect(headerValue(key)).toBe(value)
  })

  it('a CSP sai em Report-Only, com a política exportada', () => {
    expect(headerValue('Content-Security-Policy-Report-Only')).toBe(cspReportOnly)
  })

  it('nesta fase nenhuma regra aplica a CSP de verdade', () => {
    for (const rule of rules) {
      expect(rule.headers.map((header) => header.key)).not.toContain('Content-Security-Policy')
    }
  })

  it('X-XSS-Protection não é emitido', () => {
    for (const rule of rules) {
      expect(rule.headers.map((header) => header.key.toLowerCase())).not.toContain(
        'x-xss-protection',
      )
    }
  })

  it('nenhum cabeçalho se repete na regra de todas as rotas', () => {
    const keys = catchAllHeaders.map((header) => header.key.toLowerCase())
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('a regra de todas as rotas vem antes das regras de caminho específico', () => {
    expect(rules[0]?.source).toBe('/(.*)')
  })

  it('a Permissions-Policy não bloqueia tela cheia nem autoplay do vídeo', () => {
    expect(headerValue('Permissions-Policy')).not.toMatch(/fullscreen|autoplay/)
  })

  it('o HSTS não pede preload', () => {
    expect(headerValue('Strict-Transport-Security')).not.toContain('preload')
  })
})

describe('política de CSP', () => {
  const production = directivesOf(buildCsp('production'))

  it.each([
    ['default-src', "'self'"],
    ['script-src', "'self' 'unsafe-inline'"],
    ['style-src', "'self'"],
    ['style-src-elem', "'self'"],
    ['style-src-attr', "'unsafe-inline'"],
    ['img-src', "'self' data:"],
    ['font-src', "'self'"],
    ['connect-src', "'self'"],
    ['media-src', "'self'"],
    ['frame-src', 'https://www.youtube-nocookie.com'],
    ['worker-src', "'self'"],
    ['manifest-src', "'self'"],
    ['object-src', "'none'"],
    ['base-uri', "'self'"],
    ['form-action', "'self'"],
    ['frame-ancestors', "'none'"],
  ])('em produção, %s é %s', (name, sources) => {
    expect(production.get(name)).toBe(sources)
  })

  it('em produção a política tem só essas diretivas', () => {
    expect(production.size).toBe(16)
  })

  it('a constante é a política montada pelo ambiente atual', () => {
    expect(cspReportOnly).toBe(buildCsp(process.env.NODE_ENV))
  })

  it('a política é a lista de diretivas unida por ponto e vírgula', () => {
    const list = cspDirectives('production') as [string, string[]][]
    expect(buildCsp('production')).toBe(
      list.map(([name, sources]) => [name, ...sources].join(' ')).join('; '),
    )
  })

  it.each(['production', 'test', undefined])(
    'fora de development (%s) não há unsafe-eval',
    (env) => {
      expect(buildCsp(env)).not.toContain("'unsafe-eval'")
      expect(buildCsp(env)).not.toContain('va.vercel-scripts.com')
    },
  )

  it('em development o script libera unsafe-eval e o analytics de depuração', () => {
    const development = directivesOf(buildCsp('development'))
    expect(development.get('script-src')).toBe(
      "'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com",
    )
    expect(development.get('connect-src')).toBe("'self'")
  })

  it('não usa upgrade-insecure-requests, que o Report-Only ignora', () => {
    expect(buildCsp('production')).not.toContain('upgrade-insecure-requests')
    expect(buildCsp('development')).not.toContain('upgrade-insecure-requests')
  })

  it('não usa nonce nem strict-dynamic: o site é estático', () => {
    expect(buildCsp('production')).not.toMatch(/nonce-|strict-dynamic/)
  })
})

describe('cache de arquivos estáticos', () => {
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
    expect([...staticAssetPaths].sort()).toEqual(['/imgs/:path*'])
  })

  it('o cache de /imgs continua o mesmo', () => {
    expect(rules).toContainEqual({
      source: '/imgs/:path*',
      headers: [
        { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
      ],
    })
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

describe('um lugar só para os cabeçalhos', () => {
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers?: Rule[] }
  const vercelKeys = (vercel.headers ?? []).flatMap((rule) =>
    rule.headers.map((header) => header.key.toLowerCase()),
  )

  it('nenhum cabeçalho do headers.config.mjs se repete no vercel.json', () => {
    const configKeys = rules.flatMap((rule) =>
      rule.headers.map((header) => header.key.toLowerCase()),
    )
    expect(configKeys.filter((key) => vercelKeys.includes(key))).toEqual([])
  })
})

describe('next.config.mjs', () => {
  const config = readFileSync('next.config.mjs', 'utf8')

  it('o config final, já com o plugin do next-intl, serve as regras do módulo', async () => {
    const { default: nextConfig } = await import('../../next.config.mjs')
    expect(await nextConfig.headers?.()).toEqual(rules)
  })

  it('não define cabeçalho próprio', () => {
    expect(config).not.toContain('Cache-Control')
    expect(config).not.toContain('immutable')
    expect(config).not.toMatch(/Content-Security-Policy|Strict-Transport-Security|X-Frame-Options/)
  })
})
