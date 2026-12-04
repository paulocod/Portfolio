import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { parse } from 'yaml'

type Workflow = { jobs: Record<string, { steps: { name?: string; run?: string }[] }> }

const workflow = parse(readFileSync('.github/workflows/release.yml', 'utf8')) as Workflow

const script = workflow.jobs.release?.steps.find((step) => step.name === 'Tag the commit')
  ?.run as string

const IDENTITY = {
  GIT_AUTHOR_NAME: 'teste',
  GIT_AUTHOR_EMAIL: 'teste@example.com',
  GIT_COMMITTER_NAME: 'teste',
  GIT_COMMITTER_EMAIL: 'teste@example.com',
  GIT_CONFIG_COUNT: '2',
  GIT_CONFIG_KEY_0: 'commit.gpgsign',
  GIT_CONFIG_VALUE_0: 'false',
  GIT_CONFIG_KEY_1: 'tag.gpgsign',
  GIT_CONFIG_VALUE_1: 'false',
}

describe('release.yml: tag do commit', () => {
  let root = ''
  let work = ''
  let origin = ''

  const git = (cwd: string, args: string[], env: Record<string, string> = {}) => {
    const result = spawnSync('git', args, {
      cwd,
      encoding: 'utf8',
      env: { ...process.env, ...IDENTITY, ...env },
    })
    if (result.status !== 0) throw new Error(`git ${args.join(' ')}: ${result.stderr}`)
    return result.stdout.trim()
  }

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'release-tag-'))
    work = join(root, 'work')
    origin = join(root, 'origin.git')
    git(root, ['init', '-q', '--bare', origin])
    git(root, ['init', '-q', work])
    git(work, ['remote', 'add', 'origin', origin])
  })

  afterEach(() => rmSync(root, { recursive: true, force: true }))

  const commit = (date: string) => {
    git(work, ['commit', '-q', '--allow-empty', '-m', 'x'], {
      GIT_AUTHOR_DATE: date,
      GIT_COMMITTER_DATE: date,
    })
    return git(work, ['rev-parse', 'HEAD'])
  }

  const release = (date: string, existing: string[] = []) => {
    const earlier = commit('2026-01-01T00:00:00Z')
    for (const tag of existing) git(work, ['tag', tag, earlier])
    const sha = commit(date)
    const output = join(root, 'output')
    const result = spawnSync('bash', ['-e', '-c', script], {
      cwd: work,
      encoding: 'utf8',
      env: { ...process.env, ...IDENTITY, GITHUB_SHA: sha, GITHUB_OUTPUT: output },
    })
    if (result.status !== 0) throw new Error(result.stderr)
    return readFileSync(output, 'utf8').trim().replace(/^tag=/, '')
  }

  it('usa a data UTC do commit no formato vAAAA.MM.DD', () => {
    expect(release('2026-12-02T15:00:00Z')).toBe('v2026.12.02')
  })

  it('converte para UTC antes de pegar o dia', () => {
    expect(release('2026-12-02T22:30:00-03:00')).toBe('v2026.12.03')
  })

  it('vira o ano pela data UTC', () => {
    expect(release('2027-01-05T01:00:00+02:00')).toBe('v2027.01.04')
  })

  it('no segundo lançamento do dia usa o sufixo .2, depois .3', () => {
    expect(release('2026-12-02T15:00:00Z', ['v2026.12.02'])).toBe('v2026.12.02.2')
  })

  it('no terceiro lançamento do dia usa o sufixo .3', () => {
    expect(release('2026-12-02T15:00:00Z', ['v2026.12.02', 'v2026.12.02.2'])).toBe('v2026.12.02.3')
  })

  it('segue do maior sufixo, mesmo com buraco ou fora de ordem', () => {
    expect(release('2026-12-02T15:00:00Z', ['v2026.12.02.3', 'v2026.12.02'])).toBe('v2026.12.02.4')
  })

  it('ignora tags de outros dias e fora do padrão', () => {
    const others = ['v2026.12.01', 'v2026.12.01.2', 'v1.0.0', 'v2026.12.020', 'v2026.12.02.x']
    expect(release('2026-12-02T15:00:00Z', others)).toBe('v2026.12.02')
  })

  it('publica a tag no origin', () => {
    const tag = release('2026-12-02T15:00:00Z')
    expect(git(work, ['ls-remote', '--tags', 'origin'])).toContain(`refs/tags/${tag}`)
  })

  it('não cria outra tag se o commit já tem uma v*', () => {
    const sha = commit('2026-12-02T15:00:00Z')
    git(work, ['tag', 'v2026.12.09', sha])
    const output = join(root, 'output')
    const result = spawnSync('bash', ['-e', '-c', script], {
      cwd: work,
      encoding: 'utf8',
      env: { ...process.env, ...IDENTITY, GITHUB_SHA: sha, GITHUB_OUTPUT: output },
    })
    expect(result.status).toBe(0)
    expect(readFileSync(output, 'utf8').trim()).toBe('tag=v2026.12.09')
    expect(git(work, ['tag', '--list'])).toBe('v2026.12.09')
  })
})
