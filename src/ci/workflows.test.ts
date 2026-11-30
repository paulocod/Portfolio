import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'

interface Step {
  name?: string
  uses?: string
  run?: string
  with?: Record<string, unknown>
  'continue-on-error'?: boolean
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
  it('usa Node 22 ou superior', () => {
    const major = Number.parseInt(ci.env?.NODE_VERSION ?? '0', 10)
    expect(major).toBeGreaterThanOrEqual(22)
  })

  it('todo setup-node usa a versão do env e cache de npm', () => {
    const setups = stepsOf(ci).filter((step) => step.uses?.startsWith('actions/setup-node'))
    expect(setups.length).toBeGreaterThan(0)
    for (const step of setups) {
      expect(String(step.with?.['node-version'])).toMatch(/\benv\.NODE_VERSION\b/)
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

describe('ci.yml: push', () => {
  it('roda em push na main e na dev', () => {
    expect(ci.on.push?.branches).toEqual(expect.arrayContaining(['main', 'dev']))
  })
})
