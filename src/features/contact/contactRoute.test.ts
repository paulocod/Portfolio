import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('rota /contato', () => {
  const path = 'src/app/[locale]/contato/page.tsx'

  it('existe, é de servidor e declara os alternates do idioma', () => {
    expect(existsSync(path)).toBe(true)
    const page = readFileSync(path, 'utf8')
    expect(page).not.toContain("'use client'")
    expect(page).toContain("from '@/features/contact/ContactPage'")
    expect(page).toContain("localizedMetadata(params, '/contato', { key: 'contact' })")
    expect(page).toContain('<ContactPage />')
  })
})
