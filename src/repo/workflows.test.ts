import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { parse } from 'yaml'

type Step = {
  name?: string
  uses?: string
  run?: string
  with?: Record<string, unknown>
  'continue-on-error'?: boolean
  if?: string
  env?: Record<string, string>
  'timeout-minutes'?: number
}

type Job = {
  name?: string
  'timeout-minutes'?: number
  steps: Step[]
  if?: string
  permissions?: Record<string, string>
  'continue-on-error'?: boolean
}

type Workflow = {
  on: {
    push?: { branches?: string[] }
    pull_request?: { branches?: string[] } | null
    workflow_dispatch?: unknown
  }
  env?: Record<string, string>
  concurrency?: { group?: string; 'cancel-in-progress'?: boolean }
  permissions?: Record<string, string>
  jobs: Record<string, Job>
}

const INFORMATIVE_JOBS = ['full-audit', 'signatures']

const load = (file: string): Workflow => parse(readFileSync(`.github/workflows/${file}`, 'utf8'))

const ci = load('ci.yml')
const review = load('dependency-review.yml')
const release = load('release.yml')
const releaseRaw = readFileSync('.github/workflows/release.yml', 'utf8')

const stepsOf = (workflow: Workflow): Step[] =>
  Object.values(workflow.jobs).flatMap((job) => job.steps)
const commands = (workflow: Workflow): string[] =>
  stepsOf(workflow)
    .map((step) => step.run)
    .filter((run): run is string => Boolean(run))

describe('ci.yml: o que roda', () => {
  it.each([['npm run lint'], ['npm run type-check'], ['npm test']])('executa %s', (command) => {
    expect(commands(ci)).toContain(command)
  })

  it('o Build Test executa npm run build', () => {
    const run = ci.jobs['build-test'].steps.map((step) => step.run)
    expect(run).toContain('npm run build')
  })

  it('o lint do pacote é o biome', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
    expect(pkg.scripts.lint).toMatch(/^biome check/)
    expect(pkg.scripts['type-check']).toMatch(/tsc --noEmit/)
    expect(pkg.scripts.build).toBe('next build')
  })

  it('nenhum passo ou job ignora falha, exceto a auditoria completa informativa', () => {
    for (const [name, job] of Object.entries(ci.jobs)) {
      if (!INFORMATIVE_JOBS.includes(name)) expect(job['continue-on-error'], name).not.toBe(true)
      for (const step of job.steps) expect(step['continue-on-error']).not.toBe(true)
    }
  })
})

describe('ci.yml: auditoria de dependências', () => {
  const gate = ci.jobs.security
  const informative = ci.jobs['full-audit']
  const signatures = ci.jobs.signatures

  it('o portão audita só o que vai para produção, a partir da severidade moderada', () => {
    expect(commands({ ...ci, jobs: { gate } })).toContain(
      'npm audit --omit=dev --audit-level=moderate',
    )
  })

  describe('assinaturas do registro', () => {
    const step = signatures?.steps.find((item) => item.run?.includes('npm audit signatures'))
    const script = step?.run ?? ''
    const bin = mkdtempSync(join(tmpdir(), 'signatures-'))
    const counter = join(bin, 'calls')

    beforeAll(() => {
      writeFileSync(
        join(bin, 'npm'),
        '#!/bin/bash\nn=$(cat "$COUNTER" 2>/dev/null || echo 0)\nn=$((n+1))\necho "$n" > "$COUNTER"\n[ "$n" -ge "$PASS_AT" ]\n',
        { mode: 0o755 },
      )
      writeFileSync(join(bin, 'sleep'), '#!/bin/bash\nexit 0\n', { mode: 0o755 })
    })

    afterAll(() => rmSync(bin, { recursive: true, force: true }))

    const run = (passAt: number) => {
      rmSync(counter, { force: true })
      const result = spawnSync('bash', ['-e', '-c', script], {
        env: {
          ...process.env,
          PATH: `${bin}:${process.env.PATH}`,
          COUNTER: counter,
          PASS_AT: String(passAt),
        },
        encoding: 'utf8',
      })
      return { status: result.status, calls: Number(readFileSync(counter, 'utf8')) }
    }

    it('as assinaturas são conferidas num job informativo, fora do portão', () => {
      expect(step).toBeDefined()
      expect(signatures['continue-on-error']).toBe(true)
      expect(commands({ ...ci, jobs: { gate } })).not.toContain('npm audit signatures')
      expect(gate.steps.some((item) => item.run?.includes('npm audit signatures'))).toBe(false)
    })

    it.each([
      [1, 1],
      [2, 2],
      [3, 3],
    ])('passa quando a conferência passa na tentativa %i, com %i chamadas', (passAt, calls) => {
      expect(run(passAt)).toEqual({ status: 0, calls })
    })

    it('falha depois de 3 tentativas quando a conferência nunca passa', () => {
      expect(run(99)).toEqual({ status: 1, calls: 3 })
    })

    it('o passo tem limite de tempo', () => {
      expect(step?.['timeout-minutes']).toBeGreaterThan(0)
    })
  })

  it('o portão mantém o nome que a proteção de branch vai exigir', () => {
    expect(gate?.name).toBe('Security Analysis')
  })

  it('a auditoria completa é um job à parte, informativo e sem bloquear', () => {
    expect(informative).toBeDefined()
    expect(informative['continue-on-error']).toBe(true)
    expect(commands({ ...ci, jobs: { informative } })).toEqual(['npm audit --audit-level=moderate'])
  })

  it('o portão não roda a auditoria completa', () => {
    expect(commands({ ...ci, jobs: { gate } })).not.toContain('npm audit --audit-level=moderate')
  })
})

describe('ci.yml: E2E', () => {
  const e2e = ci.jobs.e2e
  const commandsOf = (job: Job): string[] =>
    job.steps.map((step) => step.run).filter((run): run is string => Boolean(run))

  it('é um job à parte, chamado E2E, que falha o workflow e não é informativo', () => {
    expect(e2e?.name).toBe('E2E')
    expect(e2e['continue-on-error']).not.toBe(true)
    expect(INFORMATIVE_JOBS).not.toContain('e2e')
  })

  it('instala tudo, porque o Playwright é dependência de desenvolvimento', () => {
    expect(commandsOf(e2e)).toContain('npm ci')
  })

  it('instala só o Chromium, com as dependências do sistema', () => {
    expect(commandsOf(e2e)).toContain('npx playwright install --with-deps chromium')
  })

  it('guarda o cache dos navegadores pela versão do lock', () => {
    const cache = e2e.steps.find((step) => step.uses?.startsWith('actions/cache'))
    expect(cache?.with?.path).toBe('~/.cache/ms-playwright')
    expect(String(cache?.with?.key)).toContain("hashFiles('package-lock.json')")
  })

  it('constrói a aplicação e roda o npm run e2e depois do build', () => {
    const run = commandsOf(e2e)
    const build = run.indexOf('npm run build')
    expect(build).toBeGreaterThanOrEqual(0)
    expect(run.indexOf('npm run e2e')).toBeGreaterThan(build)
  })

  it('tem limite de tempo de 10 minutos', () => {
    expect(e2e['timeout-minutes']).toBe(10)
  })

  it('o script e2e do pacote roda o playwright test', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
    expect(pkg.scripts.e2e).toBe('playwright test')
  })
})

describe('instalação sem scripts de dependências', () => {
  it('o .npmrc desliga os scripts de ciclo de vida das dependências', () => {
    expect(readFileSync('.npmrc', 'utf8')).toMatch(/^ignore-scripts=true$/m)
  })

  it('o projeto não depende de script de ciclo de vida próprio', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
    const lifecycle = Object.keys(pkg.scripts).filter(
      (name) => /^(pre|post)/.test(name) || /^(install|prepare|publish)$/.test(name),
    )
    expect(lifecycle).toEqual([])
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
    ['release.yml', release],
  ])('%s não usa || true, always() nem continue-on-error', (_name, workflow) => {
    for (const [name, job] of Object.entries(workflow.jobs)) {
      if (!(workflow === ci && INFORMATIVE_JOBS.includes(name)))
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
  const cacheIndex = steps.findIndex((step) => /^actions\/cache@v\d+$/.test(step.uses ?? ''))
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

describe('release.yml: gatilho', () => {
  it('roda em push na main e por disparo manual, nunca em PR', () => {
    expect(release.on.push?.branches).toEqual(['main'])
    expect(release.on).toHaveProperty('workflow_dispatch')
    expect(release.on).not.toHaveProperty('pull_request')
  })

  it('o disparo manual só lança a partir da main', () => {
    for (const job of Object.values(release.jobs))
      expect(job.if).toBe("github.ref == 'refs/heads/main'")
  })

  it('não cancela um lançamento em andamento', () => {
    expect(release.concurrency?.group).toContain('github.workflow')
    expect(release.concurrency?.['cancel-in-progress']).toBe(false)
  })
})

describe('release.yml: permissões', () => {
  it('só este workflow escreve no conteúdo', () => {
    expect(release.permissions).toEqual({ contents: 'write' })
    for (const workflow of [ci, review]) {
      expect(Object.values(workflow.permissions ?? {})).not.toContain('write')
      for (const job of Object.values(workflow.jobs))
        expect(Object.values(job.permissions ?? {})).not.toContain('write')
    }
  })

  it('usa só o token do próprio workflow, sem segredo novo', () => {
    expect(releaseRaw).not.toMatch(/secrets\./)
    expect(releaseRaw).toMatch(/GH_TOKEN: \$\{\{ github\.token \}\}/)
  })
})

describe('release.yml: tag e release', () => {
  const steps = stepsOf(release)
  const checkout = steps.find((step) => step.uses?.startsWith('actions/checkout'))
  const script = commands(release).join('\n')

  it('faz checkout com todo o histórico e as tags', () => {
    expect(checkout?.uses).toMatch(/^actions\/checkout@v\d+$/)
    expect(checkout?.with?.['fetch-depth']).toBe(0)
    expect(checkout?.with?.['fetch-tags']).toBe(true)
  })

  it('não cria tag se o commit já tem uma v*', () => {
    expect(script).toMatch(/git tag --points-at "\$GITHUB_SHA" --list 'v\*'/)
  })

  it('calcula a tag pela data UTC do commit com o script testado', () => {
    expect(script).toMatch(/git show -s --format=%cI "\$GITHUB_SHA"/)
    expect(script).toContain('node scripts/release-tag.mjs')
  })

  it('cria o release com notas geradas, a tag já publicada e marcado como o mais recente', () => {
    const create = script.split('\n').find((line) => line.includes('gh release create'))
    expect(create).toContain('--generate-notes')
    expect(create).toContain('--verify-tag')
    expect(create).toContain('--latest')
  })

  it('as notas começam na tag v* anterior ao commit, quando ela existe', () => {
    expect(script).toMatch(/git describe --tags --abbrev=0 --match 'v\*' "\$TAG\^"/)
    const create = script.split('\n').find((line) => line.includes('gh release create'))
    expect(script).toContain('--notes-start-tag "$previous"')
    expect(create).toMatch(/"\$\{start\[@\]\}"$/)
  })

  it('não publica artefato', () => {
    expect(script).not.toContain('gh release upload')
    expect(steps.filter((step) => step.uses?.startsWith('actions/upload-artifact'))).toEqual([])
  })
})
