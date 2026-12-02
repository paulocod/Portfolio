export const THEMES = ['dark', 'light']

export const WIDTHS = [1440, 768, 390]

export const MOBILE_WIDTH = 390

export const EXTRA_ROUTES = ['/pt/nao-existe', '/en/nao-existe']

export const NOT_FOUND_ROUTES = EXTRA_ROUTES

export const QUERY_ROUTES = [
  '/pt/journal?vista=lista',
  '/pt/journal?q=idempotencia',
  '/pt/projetos?vista=lista',
]

export const SEARCH_ROUTE = '/pt/journal'

export const SEARCH_TERM = 'idempotencia'

export const THEME_ROUTE = '/pt'

const CSP_HEADER = 'content-security-policy-report-only'

export const VIDEO_ROUTE = '/pt/journal/entrega-pelo-menos-uma-vez'

export const cspRoutes = (sitemapPaths) => [
  ...new Set([...sitemapPaths, ...EXTRA_ROUTES, ...QUERY_ROUTES, VIDEO_ROUTE]),
]

export const responseProblems = (route, response) => {
  if (!response) return [`${route}: sem resposta`]
  const problems = []
  if (!response.headers[CSP_HEADER]) problems.push(`${route}: sem ${CSP_HEADER}`)
  const expected = NOT_FOUND_ROUTES.includes(route) ? 404 : null
  if (expected !== null && response.status !== expected) {
    problems.push(`${route}: status ${response.status}, esperado ${expected}`)
  }
  return problems
}

export const installCspCollector = (scope) => {
  const target = scope ?? window
  target.__csp = []
  target.addEventListener(
    'securitypolicyviolation',
    (event) => {
      target.__csp.push({
        violatedDirective: event.violatedDirective,
        effectiveDirective: event.effectiveDirective,
        blockedURI: event.blockedURI,
        sourceFile: event.sourceFile,
        lineNumber: event.lineNumber,
        disposition: event.disposition,
      })
    },
    true,
  )
}

const keyOf = (record) => [record.violatedDirective, record.blockedURI, record.route].join('\n')

export const groupViolations = (records) => {
  const groups = new Map()
  for (const record of records) {
    const key = keyOf(record)
    const group = groups.get(key) ?? {
      violatedDirective: record.violatedDirective,
      blockedURI: record.blockedURI,
      route: record.route,
      count: 0,
      contexts: [],
    }
    group.count += 1
    const context = `${record.theme}/${record.width}`
    if (!group.contexts.includes(context)) group.contexts.push(context)
    groups.set(key, group)
  }
  return [...groups.values()].sort(
    (a, b) =>
      a.violatedDirective.localeCompare(b.violatedDirective) ||
      a.blockedURI.localeCompare(b.blockedURI) ||
      a.route.localeCompare(b.route),
  )
}

const lineOf = (group) =>
  `${group.violatedDirective}  ${group.blockedURI || 'inline'}  ${group.route}  (${group.count}x: ${group.contexts.join(', ')})`

export const formatViolations = (groups) => {
  if (groups.length === 0) return 'nenhuma violação de CSP\n'
  const title = `${groups.length} ${groups.length === 1 ? 'violação' : 'violações'} de CSP`
  return `${title}\n\n${groups.map(lineOf).join('\n')}\n`
}

export const exitCodeFor = (groups) => (groups.length === 0 ? 0 : 1)
