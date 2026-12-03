import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'

type Ignore = {
  'dependency-name': string
  'update-types'?: string[]
}

type Update = {
  'package-ecosystem': string
  'target-branch': string
  schedule: { interval: string }
  'commit-message': { prefix: string }
  'open-pull-requests-limit': number
  groups?: Record<string, { 'update-types'?: string[]; 'exclude-patterns'?: string[] }>
  ignore?: Ignore[]
  cooldown?: { 'default-days'?: number }
}

const config = parse(readFileSync('.github/dependabot.yml', 'utf8')) as {
  version: number
  updates: Update[]
}

const ecosystem = (name: string): Update => {
  const update = config.updates.find((entry) => entry['package-ecosystem'] === name)
  if (!update) throw new Error(`sem ${name} no dependabot.yml`)
  return update
}

const npm = ecosystem('npm')
const actions = ecosystem('github-actions')

describe('dependabot', () => {
  it('é a versão 2 e abre os PRs contra a dev', () => {
    expect(config.version).toBe(2)
    for (const update of config.updates) expect(update['target-branch']).toBe('dev')
  })

  it('npm é semanal com chore(deps) e actions é mensal com ci(deps)', () => {
    expect(npm.schedule.interval).toBe('weekly')
    expect(npm['commit-message'].prefix).toBe('chore(deps)')
    expect(actions.schedule.interval).toBe('monthly')
    expect(actions['commit-message'].prefix).toBe('ci(deps)')
  })

  it('ignora versão maior de next, react, react-dom e dos tipos do react', () => {
    const majors = (npm.ignore ?? [])
      .filter((entry) => entry['update-types']?.includes('version-update:semver-major'))
      .map((entry) => entry['dependency-name'])
    expect(majors.sort()).toEqual(
      ['@types/react', '@types/react-dom', 'next', 'react', 'react-dom'].sort(),
    )
  })

  it('o grupo de minor e patch deixa three e @react-three em PRs próprios', () => {
    const group = Object.values(npm.groups ?? {})
    expect(group).toHaveLength(1)
    expect(group[0]['update-types']?.sort()).toEqual(['minor', 'patch'])
    expect(group[0]['exclude-patterns']?.sort()).toEqual(
      ['three', '@types/three', '@react-three/*'].sort(),
    )
  })

  it.each([
    ['npm', npm],
    ['github-actions', actions],
  ])('%s espera 7 dias antes de propor uma versão recém-publicada', (_name, update) => {
    expect(update.cooldown?.['default-days']).toBe(7)
  })
})
