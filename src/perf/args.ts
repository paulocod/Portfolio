export const DEFAULT_PAGES = [
  '/pt',
  '/pt/sobre',
  '/pt/projetos',
  '/pt/projetos/plataforma-de-servicos',
  '/pt/experiencia',
  '/pt/journal',
  '/pt/contato',
  '/pt/nao-existe',
  '/en',
]

export const PROFILE_NAMES = ['mobile', 'desktop']

export interface Options {
  base: string
  runs: number
  pages: string[]
  profiles: string[]
  json: string | null
  throttle: boolean
  paused: boolean
}

const valueAfter = (argv: readonly string[], index: number, flag: string): string => {
  const value = argv[index + 1]
  if (value === undefined || value.startsWith('--')) throw new Error(`${flag} pede um valor`)
  return value
}

const parseRuns = (value: string): number => {
  if (!/^[1-9]\d*$/.test(value)) throw new Error(`--runs precisa ser um inteiro positivo: ${value}`)
  return Number(value)
}

const parsePages = (value: string): string[] => {
  const pages = value.split(',').map((page) => page.trim())
  if (pages.some((page) => !page.startsWith('/'))) {
    throw new Error(`--pages pede caminhos que começam com "/": ${value}`)
  }
  return pages
}

const parseProfile = (value: string): string[] => {
  if (!PROFILE_NAMES.includes(value)) {
    throw new Error(`--profile desconhecido: ${value} (use ${PROFILE_NAMES.join(' ou ')})`)
  }
  return [value]
}

export const parseArgs = (argv: readonly string[]): Options => {
  const options: Options = {
    base: 'http://localhost:3000',
    runs: 5,
    pages: DEFAULT_PAGES,
    profiles: PROFILE_NAMES,
    json: null,
    throttle: true,
    paused: false,
  }
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index]
    if (flag === '--no-throttle') options.throttle = false
    else if (flag === '--paused') options.paused = true
    else if (flag === '--base') options.base = valueAfter(argv, index++, flag).replace(/\/+$/, '')
    else if (flag === '--runs') options.runs = parseRuns(valueAfter(argv, index++, flag))
    else if (flag === '--pages') options.pages = parsePages(valueAfter(argv, index++, flag))
    else if (flag === '--profile') options.profiles = parseProfile(valueAfter(argv, index++, flag))
    else if (flag === '--json') options.json = valueAfter(argv, index++, flag)
    else throw new Error(`Opção desconhecida: ${flag}`)
  }
  return options
}
