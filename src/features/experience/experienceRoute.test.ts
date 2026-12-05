import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('rota /experiencia', () => {
  const path = 'src/app/[locale]/experiencia/page.tsx'

  it('existe, é de servidor e declara os alternates do idioma', () => {
    expect(existsSync(path)).toBe(true)
    const page = readFileSync(path, 'utf8')
    expect(page).not.toContain("'use client'")
    expect(page).toContain("from '@/features/experience/ExperiencePage'")
    expect(page).toContain("localizedMetadata(params, '/experiencia', { key: 'experience' })")
    expect(page).toContain('<ExperiencePage />')
  })
})
