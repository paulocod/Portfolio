import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('not-found do idioma', () => {
  const page = readFileSync('src/app/[locale]/not-found.tsx', 'utf8')

  it('é de servidor, sem framer-motion, e usa a página nova com a fonte experimental', () => {
    expect(page).not.toContain("'use client'")
    expect(page).not.toContain('framer-motion')
    expect(page).toContain("from '@/notfound/NotFoundPage'")
    expect(page).toContain("from '@/notfound/rubik'")
    expect(page).toContain('numeralClassName={rubikGlitch.className}')
  })

  it('a fonte experimental é carregada só aqui, sem preload', () => {
    const font = readFileSync('src/notfound/rubik.ts', 'utf8')
    expect(font).toContain("from 'next/font/google'")
    expect(font).toContain('Rubik_Glitch')
    expect(font).toContain('preload: false')
    expect(font).toContain("display: 'swap'")
    const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')
    expect(layout).not.toContain('Rubik')
  })

  it('o catch-all responde 404 de verdade', () => {
    const rest = readFileSync('src/app/[locale]/[...rest]/page.tsx', 'utf8')
    expect(rest).toContain('notFound()')
  })
})
