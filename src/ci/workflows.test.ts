import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'

interface Step {
  name?: string
  uses?: string
  run?: string
  with?: Record<string, unknown>
  'continue-on-error'?: boolean
  if?: string
  env?: Record<string, string>
  'timeout-minutes'?: number
}

interface Job {
  steps: Step[]
  'continue-on-error'?: boolean
}

interface Workflow {
  on: { push?: { branches?: string[] }; pull_request?: { branches?: string[] } | null }
  env?: Record<string, string>
  concurrency?: { group?: string; 'cancel-in-progress'?: boolean }
  permissions?: Record<string, string>
  jobs: Record<string, Job>
}

const load = (file: string): Workflow => parse(readFileSync(`.github/workflows/${file}`, 'utf8'))

const ci = load('ci.yml')
const review = load('dependency-review.yml')

const stepsOf = (workflow: Workflow): Step[] =>
  Object.values(workflow.jobs).flatMap((job) => job.steps)
const commands = (workflow: Workflow): string[] =>
  stepsOf(workflow)
    .map((step) => step.run)
    .filter((run): run is string => Boolean(run))

describe('ci.yml: o que roda', () => {
  it.each([['npm run lint'], ['npm run type-check'], ['npm test'], ['npm run build']])(
    'executa %s',
    (command) => {
      expect(commands(ci)).toContain(command)
    },
  )

  it('o lint do pacote é o biome', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
    expect(pkg.scripts.lint).toMatch(/^biome check/)
    expect(pkg.scripts['type-check']).toMatch(/tsc --noEmit/)
    expect(pkg.scripts.build).toBe('next build')
  })

  it('nenhum passo ou job ignora falha', () => {
    for (const job of Object.values(ci.jobs)) {
      expect(job['continue-on-error']).not.toBe(true)
      for (const step of job.steps) expect(step['continue-on-error']).not.toBe(true)
    }
  })
})

describe('ci.yml: Node e cache', () => {
  const nvmrc = readFileSync('.nvmrc', 'utf8').trim()
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'))

  it('o .nvmrc fixa o Node 24', () => {
    expect(nvmrc).toBe('24')
  })

  it('o engines do package.json bate com o .nvmrc', () => {
    expect(pkg.engines?.node).toBe(`${nvmrc}.x`)
  })

  it('o CI não guarda versão do Node no env', () => {
    expect(ci.env?.NODE_VERSION).toBeUndefined()
  })

  it('todo setup-node lê o .nvmrc e usa cache de npm', () => {
    const setups = stepsOf(ci).filter((step) => step.uses?.startsWith('actions/setup-node'))
    expect(setups.length).toBe(Object.keys(ci.jobs).length)
    for (const step of setups) {
      expect(step.with?.['node-version-file']).toBe('.nvmrc')
      expect(step.with?.['node-version']).toBeUndefined()
      expect(step.with?.cache).toBe('npm')
    }
  })
})

describe('ci.yml: build como na Vercel', () => {
  it('o job de build instala sem devDependencies', () => {
    const build = ci.jobs['build-test']
    const install = build.steps.find((step) => step.run?.startsWith('npm ci'))
    expect(install?.run).toBe('npm ci --omit=dev')
  })

  it('os jobs de lint e de segurança instalam tudo', () => {
    const installs = Object.entries(ci.jobs)
      .filter(([name]) => name !== 'build-test')
      .flatMap(([, job]) => job.steps.filter((step) => step.run?.startsWith('npm ci')))
    expect(installs.length).toBeGreaterThan(0)
    for (const step of installs) expect(step.run).toBe('npm ci')
  })
})

describe.each([
  ['ci.yml', ci],
  ['dependency-review.yml', review],
])('%s: gatilho', (_name, workflow) => {
  it('roda em PR contra qualquer branch', () => {
    expect(workflow.on.pull_request).toBeDefined()
    expect(workflow.on.pull_request?.branches).toBeUndefined()
  })
})

describe.each([
  ['ci.yml', ci],
  ['dependency-review.yml', review],
])('%s: concorrência', (_name, workflow) => {
  it('cancela execuções antigas do mesmo PR', () => {
    expect(workflow.concurrency?.['cancel-in-progress']).toBe(true)
  })

  it('agrupa pelo número do PR, e push nunca cancela outro push', () => {
    const group = workflow.concurrency?.group ?? ''
    expect(group).toContain('github.event.pull_request.number')
    expect(group).toContain('github.run_id')
    expect(group).not.toContain('head_ref')
  })

  it('o grupo leva o nome do workflow, para um não cancelar o outro', () => {
    expect(workflow.concurrency?.group).toContain('github.workflow')
  })
})

describe('ci.yml: permissões', () => {
  it('o token só lê o conteúdo', () => {
    expect(ci.permissions).toEqual({ contents: 'read' })
  })
})

describe('ci.yml: jobs independentes', () => {
  it('lint, build e audit rodam em paralelo, sem needs', () => {
    for (const [name, job] of Object.entries(ci.jobs)) expect(job, name).not.toHaveProperty('needs')
  })
})

describe('ci.yml: artefatos', () => {
  it('não há upload de artefato que não sobe nada', () => {
    expect(stepsOf(ci).filter((step) => step.uses?.startsWith('actions/upload-artifact'))).toEqual(
      [],
    )
  })
})

describe('falha não é escondida', () => {
  it.each([
    ['ci.yml', ci],
    ['dependency-review.yml', review],
  ])('%s não usa || true, always() nem continue-on-error', (_name, workflow) => {
    for (const [name, job] of Object.entries(workflow.jobs)) {
      expect(job['continue-on-error'], name).not.toBe(true)
      for (const step of job.steps) {
        expect(step.run ?? '').not.toMatch(/\|\|\s*true/)
        expect(step['continue-on-error']).not.toBe(true)
        expect(step.if ?? '').not.toMatch(/always\(\)/)
      }
    }
  })

  it('o dependency-review barra a partir da severidade moderada', () => {
    const step = stepsOf(review).find((item) =>
      item.uses?.startsWith('actions/dependency-review-action'),
    )
    expect(['low', 'moderate']).toContain(step?.with?.['fail-on-severity'])
  })

  it('o build roda depois da instalação de produção, no mesmo job', () => {
    const steps = ci.jobs['build-test'].steps
    const install = steps.findIndex((step) => step.run === 'npm ci --omit=dev')
    const build = steps.findIndex((step) => step.run === 'npm run build')
    expect(install).toBeGreaterThanOrEqual(0)
    expect(build).toBeGreaterThan(install)
  })
})

describe('ci.yml: smoke depois do build', () => {
  const steps = ci.jobs['build-test'].steps
  const buildIndex = steps.findIndex((step) => step.run === 'npm run build')
  const smokeIndex = steps.findIndex((step) => step.run?.includes('npm run smoke'))
  const smoke = steps[smokeIndex]

  it('roda o smoke depois do build, no mesmo job', () => {
    expect(buildIndex).toBeGreaterThanOrEqual(0)
    expect(smokeIndex).toBeGreaterThan(buildIndex)
  })

  it('sobe o servidor de produção em segundo plano na porta 3000 e guarda o PID', () => {
    expect(smoke.run).toMatch(/next start --port 3000[^\n]*&\s*$/m)
    expect(smoke.run).toMatch(/SERVER_PID=\$!/)
  })

  it('encerra o servidor pelo PID mesmo quando o smoke falha', () => {
    const run = smoke.run ?? ''
    expect(run).toMatch(/trap '[^']*kill "\$SERVER_PID"[^']*' EXIT/)
    expect(run.indexOf('trap')).toBeLessThan(run.indexOf('npm run smoke'))
  })

  it('espera o servidor com limite de 60 s antes do smoke', () => {
    const run = smoke.run ?? ''
    const wait = run.match(/curl [^\n]*--retry-max-time (\d+)[^\n]*/)
    expect(wait?.[0]).toMatch(/--retry-connrefused/)
    expect(wait?.[0]).toMatch(/--fail/)
    expect(Number(wait?.[1])).toBeLessThanOrEqual(60)
    expect(run.indexOf(wait?.[0] ?? '')).toBeLessThan(run.indexOf('npm run smoke'))
    expect(smoke['timeout-minutes']).toBeLessThanOrEqual(5)
  })

  it('aponta o smoke para o servidor local', () => {
    expect(smoke.env?.SMOKE_BASE).toBe('http://localhost:3000')
  })

  it('o smoke não esconde a falha', () => {
    expect(smoke.run).not.toMatch(/\|\|/)
    expect(smoke.run).not.toMatch(/set \+e/)
  })
})

describe('ci.yml: cache do build do Next', () => {
  const gh = (expression: string) => `$\{{ ${expression} }}`
  const steps = ci.jobs['build-test'].steps
  const cacheIndex = steps.findIndex((step) => step.uses === 'actions/cache@v4')
  const cache = steps[cacheIndex]

  it('guarda .next/cache antes do build', () => {
    expect(cacheIndex).toBeGreaterThanOrEqual(0)
    expect(cacheIndex).toBeLessThan(steps.findIndex((step) => step.run === 'npm run build'))
    expect(cache.with?.path).toBe('.next/cache')
  })

  it('a chave muda com o lock e com o código, e a restauração parcial só usa o lock', () => {
    expect(cache.with?.key).toBe(
      `${gh('runner.os')}-next-${gh("hashFiles('package-lock.json')")}-${gh("hashFiles('src/**')")}`,
    )
    expect(String(cache.with?.['restore-keys']).trim()).toBe(
      `${gh('runner.os')}-next-${gh("hashFiles('package-lock.json')")}-`,
    )
  })
})

describe('ci.yml: push', () => {
  it('roda em push na main e na dev', () => {
    expect(ci.on.push?.branches).toEqual(expect.arrayContaining(['main', 'dev']))
  })
})
