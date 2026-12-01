import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('página de 404 do idioma', () => {
  const path = 'src/app/[locale]/nao-encontrada/page.tsx'
  const page = readFileSync(path, 'utf8')

  it('é de servidor, sem framer-motion, e usa a página nova com a fonte experimental', () => {
    expect(page).not.toContain("'use client'")
    expect(page).not.toContain('framer-motion')
    expect(page).toContain("from '@/notfound/NotFoundPage'")
    expect(page).toContain("from '@/notfound/rubik'")
    expect(page).toContain('numeralClassName={rubikGlitch.className}')
  })

  it('o título é o da própria página, sem generateMetadata, porque a 404 reescrita não aplica os metadados da rota', () => {
    expect(page).not.toContain('generateMetadata')
    expect(page).not.toContain('getLocale')
  })

  it('fixa o idioma da URL dentro da própria página, porque o proxy reescrito não manda o cabeçalho do next-intl', () => {
    const validated = page.indexOf('requireLocale(')
    const fixed = page.indexOf('setRequestLocale(locale)')
    expect(validated).toBeGreaterThan(-1)
    expect(fixed).toBeGreaterThan(validated)
    expect(page).toContain('await params')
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

  it('não há catch-all, not-found de rota nem loading.tsx: a 404 é decidida no proxy', () => {
    expect(existsSync('src/app/[locale]/[...rest]')).toBe(false)
    expect(existsSync('src/app/[locale]/not-found.tsx')).toBe(false)
    expect(existsSync('src/app/[locale]/loading.tsx')).toBe(false)
  })
})
