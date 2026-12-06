import { existsSync } from 'node:fs'
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as post from '@/app/[locale]/journal/[slug]/page'
import * as project from '@/app/[locale]/projetos/[slug]/page'
import * as route from '@/app/global-not-found'
import SiteFooter from '@/components/layout/footer/SiteFooter'
import SiteHeader from '@/components/layout/header/SiteHeader'
import NotFoundPage from '@/features/notfound/NotFoundPage'
import { routing } from '@/lib/i18n/routing'
import config from '../../../next.config'

const requested = vi.hoisted(() => ({ locale: null as string | null }))
const calls = vi.hoisted(() => ({ order: [] as string[] }))
const font = vi.hoisted(() => ({ options: [] as unknown[] }))

vi.mock('next/font/google', () => ({
  Rubik_Glitch: (options: unknown) => {
    font.options.push(options)
    return { variable: 'rubik-variavel', className: 'rubik' }
  },
}))

vi.mock('@/components/layout/fonts', () => ({ fontVariableClasses: 'fontes' }))

vi.mock('next/headers', () => ({
  headers: async () => {
    calls.order.push('headers')
    return new Headers(requested.locale ? { 'x-site-locale': requested.locale } : {})
  },
}))

vi.mock('next-intl/server', () => ({
  setRequestLocale: (locale: string) => calls.order.push(`setRequestLocale:${locale}`),
  getTranslations: async ({ locale }: { locale: string }) => {
    calls.order.push(`getTranslations:${locale}`)
    return (key: string) => `${locale}.${key}`
  },
}))

type Props = { children?: ReactNode; [key: string]: unknown }

const all = (node: ReactNode): ReactElement<Props>[] =>
  Children.toArray(node).flatMap((child) =>
    isValidElement<Props>(child) ? [child, ...all(child.props.children)] : [],
  )

const renderRoute = async (locale: string | null) => {
  requested.locale = locale
  calls.order = []
  const tree = (await route.default()) as ReactElement<Props>
  return { tree, nodes: [tree, ...all(tree.props.children)] }
}

beforeEach(() => {
  requested.locale = null
})

describe('404 global', () => {
  it('lê o idioma do cabeçalho x-site-locale e o fixa antes de traduzir', async () => {
    const { tree } = await renderRoute('pt')
    expect(tree.props.lang).toBe('pt')
    expect(tree.props.className).toBe('fontes')
    expect(calls.order).toEqual(['headers', 'setRequestLocale:pt', 'getTranslations:pt'])
  })

  it.each([null, 'fr', 'xx'])('com cabeçalho %s, cai no idioma padrão', async (value) => {
    const { tree } = await renderRoute(value)
    expect(tree.props.lang).toBe(routing.defaultLocale)
    expect(calls.order).toContain(`setRequestLocale:${routing.defaultLocale}`)
  })

  it('traz o casco do site: skip link para o main, cabeçalho, main e rodapé', async () => {
    const { nodes } = await renderRoute('pt')
    const skip = nodes.find((node) => node.type === 'a')
    expect(skip?.props.href).toBe('#main-content')
    expect(skip?.props.children).toBe('pt.SkipLink')
    const main = nodes.find((node) => node.type === 'main')
    expect(main?.props.id).toBe('main-content')
    expect(nodes.some((node) => node.type === SiteHeader)).toBe(true)
    expect(nodes.find((node) => node.type === SiteFooter)?.props.locale).toBe('pt')
  })

  it('o main traz a página da 404 com a classe da fonte experimental', async () => {
    const { nodes } = await renderRoute('pt')
    const main = nodes.find((node) => node.type === 'main')
    const page = all(main?.props.children).find((node) => node.type === NotFoundPage)
    expect(page?.props.glitchClassName).toBe('rubik-variavel')
  })

  it('o título é o da própria página, sem generateMetadata', () => {
    expect(Object.keys(route)).toEqual(['default'])
  })

  it('a fonte experimental é self-hosted pelo next/font, sem preload e com swap', () => {
    expect(font.options).toEqual([
      expect.objectContaining({
        preload: false,
        display: 'swap',
        variable: '--font-rubik-glitch',
      }),
    ])
  })

  it('a flag experimental do 404 global está ligada', () => {
    expect(config.experimental?.globalNotFound).toBe(true)
  })

  it('não há catch-all, rota nao-encontrada, not-found de rota nem loading.tsx', () => {
    expect(existsSync('src/app/[locale]/[...rest]')).toBe(false)
    expect(existsSync('src/app/[locale]/nao-encontrada')).toBe(false)
    expect(existsSync('src/app/[locale]/not-found.tsx')).toBe(false)
    expect(existsSync('src/app/[locale]/loading.tsx')).toBe(false)
  })

  it('o cartão de projeto e o post só aceitam os slugs conhecidos, para o resto cair na 404 global', () => {
    expect(project.dynamicParams).toBe(false)
    expect(post.dynamicParams).toBe(false)
  })
})
