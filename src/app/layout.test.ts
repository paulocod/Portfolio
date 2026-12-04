import { getTranslations, setRequestLocale } from 'next-intl/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { siteUrl } from '@/lib/utils/siteUrl'
import { en, pt } from '@/messages'

vi.mock('@/components/layout/fonts', () => ({ fontVariableClasses: 'fontes-teste' }))

vi.mock('next-intl/server', () => ({
  setRequestLocale: vi.fn(),
  getTranslations: vi.fn(
    async ({ locale }: { locale: 'pt' | 'en' }) =>
      (key: 'SkipLink') =>
        (locale === 'pt' ? pt : en).Layout[key],
  ),
}))

const load = () => import('@/app/[locale]/layout')

type Node = { type: unknown; props: Record<string, unknown> }

const findAll = (node: unknown, match: (item: Node) => boolean): Node[] => {
  if (Array.isArray(node)) return node.flatMap((child) => findAll(child, match))
  if (!node || typeof node !== 'object' || !('props' in node)) return []
  const item = node as Node
  return [...(match(item) ? [item] : []), ...findAll(item.props.children, match)]
}

describe('layout de [locale]', () => {
  beforeEach(() => {
    vi.mocked(setRequestLocale).mockClear()
    vi.mocked(getTranslations).mockClear()
  })

  it('pré-renderiza só os dois idiomas e recusa o resto', async () => {
    const layout = await load()
    expect(layout.dynamicParams).toBe(false)
    expect(layout.generateStaticParams()).toEqual([{ locale: 'en' }, { locale: 'pt' }])
  }, 30_000)

  it('usa a URL do site como base e deixa ícones e manifest para os arquivos da pasta app', async () => {
    const { metadata } = await load()
    expect(metadata.metadataBase).toEqual(new URL(siteUrl))
    expect(metadata).not.toHaveProperty('icons')
    expect(metadata).not.toHaveProperty('manifest')
  })

  it.each(['pt', 'en'] as const)(
    'em %s, fixa o idioma, marca o html e traduz o skip link',
    async (locale) => {
      const layout = await load()
      const html = (await layout.default({
        children: 'conteúdo',
        params: Promise.resolve({ locale }),
      })) as unknown as Node
      expect(setRequestLocale).toHaveBeenCalledExactlyOnceWith(locale)
      expect(getTranslations).toHaveBeenCalledWith({ locale, namespace: 'Layout' })
      expect(html.type).toBe('html')
      expect(html.props).toMatchObject({ lang: locale, dir: 'ltr', 'data-theme': 'dark' })
      const [skip] = findAll(html, (item) => item.type === 'a')
      expect(skip.props).toMatchObject({
        href: '#main-content',
        children: (locale === 'pt' ? pt : en).Layout.SkipLink,
      })
      const [main] = findAll(html, (item) => item.type === 'main')
      expect(main.props).toMatchObject({ id: 'main-content', children: 'conteúdo' })
    },
  )

  it('idioma desconhecido dá 404 antes de fixar o idioma', async () => {
    const layout = await load()
    await expect(
      layout.default({ children: null, params: Promise.resolve({ locale: 'fr' }) }),
    ).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
    expect(setRequestLocale).not.toHaveBeenCalled()
  })
})
