import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('404 global', () => {
  const path = 'src/app/global-not-found.tsx'
  const page = readFileSync(path, 'utf8')

  it('é de servidor, sem framer-motion, e usa a página nova com a fonte experimental', () => {
    expect(page).not.toContain("'use client'")
    expect(page).not.toContain('framer-motion')
    expect(page).toContain("from '@/features/notfound/NotFoundPage'")
    expect(page).toContain("from '@/features/notfound/rubik'")
    expect(page).toContain('glitchClassName={rubikGlitch.variable}')
  })

  it('o título é o da própria página, sem generateMetadata', () => {
    expect(page).not.toContain('generateMetadata')
  })

  it('lê o idioma do cabeçalho x-site-locale do proxy e o fixa antes de renderizar', () => {
    expect(page).toContain("get('x-site-locale')")
    expect(page).toContain('isLocale(requested)')
    expect(page.indexOf('setRequestLocale(locale)')).toBeGreaterThan(page.indexOf('isLocale('))
  })

  it('traz o casco do site: skip link, cabeçalho, main e rodapé, com o idioma no html', () => {
    expect(page).toContain('site-skip-link')
    expect(page).toContain('<SiteHeader')
    expect(page).toMatch(/<main\s+id="main-content"/)
    expect(page).toContain('<SiteFooter')
    expect(page).toContain('lang={locale}')
  })

  it('a flag experimental está ligada', () => {
    expect(readFileSync('next.config.ts', 'utf8')).toContain('globalNotFound: true')
  })

  it('a fonte experimental é carregada só aqui, sem preload', () => {
    const font = readFileSync('src/features/notfound/rubik.ts', 'utf8')
    expect(font).toContain("from 'next/font/google'")
    expect(font).toContain('Rubik_Glitch')
    expect(font).toContain('preload: false')
    expect(font).toContain("display: 'swap'")
    const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')
    expect(layout).not.toContain('Rubik')
  })

  it('não há catch-all, rota nao-encontrada, not-found de rota nem loading.tsx', () => {
    expect(existsSync('src/app/[locale]/[...rest]')).toBe(false)
    expect(existsSync('src/app/[locale]/nao-encontrada')).toBe(false)
    expect(existsSync('src/app/[locale]/not-found.tsx')).toBe(false)
    expect(existsSync('src/app/[locale]/loading.tsx')).toBe(false)
  })

  it('o cartão de projeto e o post só aceitam os slugs conhecidos, para o resto cair na 404 global', () => {
    for (const route of ['projetos', 'journal']) {
      const source = readFileSync(`src/app/[locale]/${route}/[slug]/page.tsx`, 'utf8')
      expect(source).toContain('export const dynamicParams = false')
    }
  })
})
