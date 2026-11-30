import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('rota /lab', () => {
  const path = 'src/app/[locale]/lab/page.tsx'

  it('existe, é de servidor e declara os alternates do idioma', () => {
    expect(existsSync(path)).toBe(true)
    const page = readFileSync(path, 'utf8')
    expect(page).not.toContain("'use client'")
    expect(page).toContain("from '@/lab/LabPage'")
    expect(page).toContain("localizedMetadata(params, '/lab', { key: 'lab' })")
    expect(page).toContain('<LabPage />')
  })
})
