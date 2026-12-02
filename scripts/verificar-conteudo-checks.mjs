import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

export const CONTENT_DIRS = ['src/content', 'content', 'src/messages']

const KNOWN =
  /\[(?:N|TODO|AAAA|MÉTRICA|METRIC|PLACEHOLDER|Current company|Empresa[^\][\n]{0,25}|Company[^\][\n]{0,25})\]/g
const UPPERCASE = /\[[A-ZÁÉÍÓÚÇ ]{3,20}\]/g
const STRING = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g
const BRACKETED = /\[([^\][\n]{1,30})\](?!\()/g
const FOOTNOTE = /^\^?\d+$/
const TEXT_FILE = /\.(ts|tsx|js|mjs|json|md|mdx|ya?ml)$/
const TEST_FILE = /\.(test|spec)\.[^/]+$/
const TEST_DIRS = new Set(['__tests__', '__fixtures__', '__mocks__', 'fixtures'])
const ON = new Set(['1', 'true'])

const collect = (found, text, pattern, offset = 0, accept = () => true) => {
  for (const match of text.matchAll(pattern))
    if (accept(match)) found.set(offset + match.index, match[0])
}

export const findMarkers = (text, { data = false } = {}) => {
  const found = new Map()
  collect(found, text, KNOWN)
  collect(found, text, UPPERCASE)
  if (data)
    for (const literal of text.matchAll(STRING))
      collect(found, literal[0], BRACKETED, literal.index, (match) => !FOOTNOTE.test(match[1]))
  return [...found.entries()].sort(([a], [b]) => a - b).map(([, marker]) => marker)
}

const isData = (file) =>
  file.startsWith('src/content/data/') ||
  (file.startsWith('src/messages/') && file.endsWith('.json'))

export const shouldEnforce = (env) => ON.has((env.CONTENT_FINAL ?? '').trim().toLowerCase())

export const shouldRun = (env) => env.VERCEL_ENV === 'production' || shouldEnforce(env)

const isIgnored = (path) =>
  TEST_FILE.test(path) || path.split('/').some((segment) => TEST_DIRS.has(segment))

const filesIn = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? filesIn(path) : [path]
  })

export const scanContent = (root) =>
  CONTENT_DIRS.map((dir) => join(root, dir))
    .filter((dir) => existsSync(dir))
    .flatMap(filesIn)
    .map((path) => relative(root, path).split(sep).join('/'))
    .filter((file) => TEXT_FILE.test(file) && !isIgnored(file))
    .sort()
    .flatMap((file) => {
      const markers = findMarkers(readFileSync(join(root, file), 'utf8'), { data: isData(file) })
      if (markers.length === 0) return []
      const counts = {}
      for (const marker of markers) counts[marker] = (counts[marker] ?? 0) + 1
      return [{ file, counts, total: markers.length }]
    })

const describeFinding = ({ file, counts, total }) =>
  `  ${file}: ${total} (${Object.entries(counts)
    .map(([marker, count]) => `${marker} ${count}`)
    .join(', ')})`

export const verifyContent = ({ root, env }) => {
  if (!shouldRun(env)) return { exitCode: 0, output: '' }
  const findings = scanContent(root)
  const enforce = shouldEnforce(env)
  if (findings.length === 0)
    return { exitCode: 0, output: 'verificar-conteudo: sem conteúdo de exemplo\n' }
  const total = findings.reduce((sum, finding) => sum + finding.total, 0)
  const lines = [
    `verificar-conteudo: ${total} marcadores em ${findings.length} arquivos com conteúdo de exemplo`,
    ...findings.map(describeFinding),
    enforce
      ? 'CONTENT_FINAL ligado: o build para até o conteúdo de exemplo sair'
      : 'aviso: CONTENT_FINAL desligado, o build segue',
  ]
  return { exitCode: enforce ? 1 : 0, output: `${lines.join('\n')}\n` }
}
