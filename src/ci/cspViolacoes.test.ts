import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  cspRoutes,
  EXTRA_ROUTES,
  exitCodeFor,
  formatViolations,
  groupViolations,
  installCspCollector,
  NOT_FOUND_ROUTES,
  QUERY_ROUTES,
  responseProblems,
  SEARCH_ROUTE,
  SEARCH_TERM,
  THEME_ROUTE,
  THEMES,
  VIDEO_ROUTE,
  WIDTHS,
} from '../../scripts/csp-violacoes-checks.mjs'

type Recorded = { violatedDirective: string; blockedURI: string }

const violation = (
  fields: Partial<Recorded> & { route: string; theme: string; width: number },
) => ({
  violatedDirective: 'script-src-elem',
  blockedURI: 'https://example.com/a.js',
  ...fields,
})

describe('rotas da varredura', () => {
  it('usa as rotas do sitemap, as 404, as URLs com query e a página de vídeo, sem repetir', () => {
    const routes = cspRoutes(['/pt', '/en', '/pt', VIDEO_ROUTE])
    expect(routes).toEqual([
      '/pt',
      '/en',
      VIDEO_ROUTE,
      '/pt/nao-existe',
      '/en/nao-existe',
      '/pt/journal?vista=lista',
      '/pt/journal?q=idempotencia',
      '/pt/projetos?vista=lista',
    ])
  })

  it('acrescenta a página de vídeo quando o sitemap não a traz', () => {
    expect(cspRoutes(['/pt']).at(-1)).toBe(VIDEO_ROUTE)
  })

  it('cobre os dois temas, as três larguras, as 404 e as URLs com query', () => {
    expect(THEMES).toEqual(['dark', 'light'])
    expect(WIDTHS).toEqual([1440, 768, 390])
    expect(EXTRA_ROUTES).toEqual(['/pt/nao-existe', '/en/nao-existe'])
    expect(NOT_FOUND_ROUTES).toEqual(EXTRA_ROUTES)
    expect(QUERY_ROUTES).toEqual([
      '/pt/journal?vista=lista',
      '/pt/journal?q=idempotencia',
      '/pt/projetos?vista=lista',
    ])
    expect(VIDEO_ROUTE).toBe('/pt/journal/entrega-pelo-menos-uma-vez')
  })

  it('busca no journal e troca o tema na home em português', () => {
    expect(SEARCH_ROUTE).toBe('/pt/journal')
    expect(SEARCH_TERM).toBe('idempotencia')
    expect(THEME_ROUTE).toBe('/pt')
  })
})

describe('resposta de cada rota', () => {
  const csp = { 'content-security-policy-report-only': "default-src 'self'" }

  it('página com a CSP Report-Only e status certo não tem problema', () => {
    expect(responseProblems('/pt', { status: 200, headers: csp })).toEqual([])
    expect(responseProblems('/pt/nao-existe', { status: 404, headers: csp })).toEqual([])
  })

  it('falta da CSP Report-Only é problema', () => {
    expect(responseProblems('/pt', { status: 200, headers: {} })).toEqual([
      '/pt: sem content-security-policy-report-only',
    ])
  })

  it('rota inexistente que não devolve 404 é problema', () => {
    expect(responseProblems('/en/nao-existe', { status: 200, headers: csp })).toEqual([
      '/en/nao-existe: status 200, esperado 404',
    ])
  })

  it('sem resposta é problema', () => {
    expect(responseProblems('/pt', null)).toEqual(['/pt: sem resposta'])
  })
})

describe('coletor de violações', () => {
  it('guarda em __csp cada evento securitypolicyviolation', () => {
    const scope = new EventTarget() as EventTarget & { __csp?: unknown[] }
    installCspCollector(scope)
    const event = Object.assign(new Event('securitypolicyviolation'), {
      violatedDirective: 'frame-src',
      effectiveDirective: 'frame-src',
      blockedURI: 'https://www.youtube.com',
      sourceFile: '',
      lineNumber: 0,
      disposition: 'report',
    })
    scope.dispatchEvent(event)
    expect(scope.__csp).toEqual([
      {
        violatedDirective: 'frame-src',
        effectiveDirective: 'frame-src',
        blockedURI: 'https://www.youtube.com',
        sourceFile: '',
        lineNumber: 0,
        disposition: 'report',
      },
    ])
  })

  it('começa vazio a cada página', () => {
    const scope = new EventTarget() as EventTarget & { __csp?: unknown[] }
    installCspCollector(scope)
    expect(scope.__csp).toEqual([])
  })
})

describe('agrupamento', () => {
  it('junta a mesma diretiva, origem e rota vindas de temas e larguras diferentes', () => {
    const groups = groupViolations([
      violation({ route: '/pt', theme: 'dark', width: 1440 }),
      violation({ route: '/pt', theme: 'light', width: 390 }),
      violation({ route: '/pt', theme: 'light', width: 390 }),
      violation({ route: '/en', theme: 'dark', width: 1440 }),
      violation({
        route: '/pt',
        theme: 'dark',
        width: 768,
        violatedDirective: 'img-src',
        blockedURI: 'https://i.ytimg.com/vi/x/hq.jpg',
      }),
    ])
    expect(groups).toEqual([
      {
        violatedDirective: 'img-src',
        blockedURI: 'https://i.ytimg.com/vi/x/hq.jpg',
        route: '/pt',
        count: 1,
        contexts: ['dark/768'],
      },
      {
        violatedDirective: 'script-src-elem',
        blockedURI: 'https://example.com/a.js',
        route: '/en',
        count: 1,
        contexts: ['dark/1440'],
      },
      {
        violatedDirective: 'script-src-elem',
        blockedURI: 'https://example.com/a.js',
        route: '/pt',
        count: 3,
        contexts: ['dark/1440', 'light/390'],
      },
    ])
  })

  it('sem eventos não há grupo', () => {
    expect(groupViolations([])).toEqual([])
  })
})

describe('relatório e código de saída', () => {
  it('sem violação diz que está limpo e sai com 0', () => {
    expect(formatViolations([])).toBe('nenhuma violação de CSP\n')
    expect(exitCodeFor([])).toBe(0)
  })

  it('lista diretiva, origem bloqueada e rota, e sai com 1', () => {
    const groups = groupViolations([
      violation({ route: '/pt', theme: 'dark', width: 1440 }),
      violation({ route: '/pt', theme: 'light', width: 390 }),
    ])
    expect(formatViolations(groups)).toBe(
      '1 violação de CSP\n\nscript-src-elem  https://example.com/a.js  /pt  (2x: dark/1440, light/390)\n',
    )
    expect(exitCodeFor(groups)).toBe(1)
  })

  it('origem vazia aparece como inline', () => {
    const groups = groupViolations([
      violation({ route: '/pt', theme: 'dark', width: 1440, blockedURI: '' }),
    ])
    expect(formatViolations(groups)).toContain('script-src-elem  inline  /pt')
  })
})

describe('script npm', () => {
  it('npm run csp roda a varredura', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
    expect(pkg.scripts.csp).toBe(
      'node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --disable-warning=ExperimentalWarning scripts/csp-violacoes.mjs',
    )
  })
})
