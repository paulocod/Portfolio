import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('rota /projetos', () => {
  const path = 'src/app/[locale]/projetos/page.tsx'

  it('existe e renderiza a página no servidor, com os alternates do idioma', () => {
    expect(existsSync(path)).toBe(true)
    const page = readFileSync(path, 'utf8')
    expect(page).not.toContain("'use client'")
    expect(page).toContain("from '@/features/projects/ProjectsPage'")
    expect(page).toContain("localizedMetadata(params, '/projetos', { key: 'projects' })")
    expect(page).toContain('<ProjectsPage query={parseProjectsQuery(await searchParams)} />')
  })

  it('os cartões e a lista antigos saíram do repositório', () => {
    for (const old of [
      'src/components/Projects.tsx',
      'src/components/ProjectCard.tsx',
      'src/components/ProjectCard.test.tsx',
      'src/data/projects.ts',
    ]) {
      expect(existsSync(old), old).toBe(false)
    }
  })
})
