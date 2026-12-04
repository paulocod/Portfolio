import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { getPostSlugs, getPosts } from '../../features/journal/posts'
import { en, messages, pt } from '../../messages'
import { subjectLabel } from '../content/journalSubjects'
import { routing } from '../i18n/routing'
import { siteUrl } from '../utils/siteUrl'
import { defaultCard, OG_SIZE, postCard } from './ogCard'
import { OG_FONTS } from './ogFonts'

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const host = new URL(siteUrl).host

const pngSize = async (response: Response) => {
  const bytes = Buffer.from(await response.arrayBuffer())
  expect(bytes.subarray(0, 8).equals(PNG)).toBe(true)
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
}

describe('texto da imagem de compartilhamento', () => {
  it('o padrão em português segue o OgPadrao', () => {
    expect(defaultCard('pt')).toEqual({
      variant: 'name',
      brand: 'Paulo Campos',
      headline: 'Paulo Campos',
      lead: 'Engenheiro de software. Serviços, nuvem e dispositivos.',
      tag: 'portfólio',
      meta: ['Backend e tech lead', `· ${host}`],
    })
  })

  it('o padrão em inglês traz os mesmos campos traduzidos', () => {
    expect(defaultCard('en')).toMatchObject({
      lead: 'Software engineer. Services, cloud and devices.',
      tag: 'portfolio',
      meta: ['Backend and tech lead', `· ${host}`],
    })
  })

  it.each(routing.locales)(
    'em %s, o do post lê título, resumo, tipo, assunto e tempo do Journal',
    (locale) => {
      for (const post of getPosts(locale)) {
        const card = postCard(locale, post)
        expect(card.variant).toBe('post')
        expect(card.brand).toBe('Paulo Campos')
        expect(card.headline).toBe(post.title)
        expect(card.lead).toBe(post.summary)
        expect(card.tag).toBe(
          { pt: { article: 'artigo', video: 'vídeo' }, en: { article: 'article', video: 'video' } }[
            locale
          ][post.type],
        )
        expect(card.meta).toEqual([
          `${subjectLabel(post.subject, locale)} · ${post.readingMinutes} min`,
          `· ${host}`,
        ])
      }
    },
  )

  it('o tamanho é 1200 por 630', () => {
    expect(OG_SIZE).toEqual({ width: 1200, height: 630 })
  })
})

describe('fontes da imagem', () => {
  it('Space Grotesk, Space Mono e Inter vêm de arquivos TTF do repositório, com a licença ao lado', () => {
    const files = readdirSync('src/lib/fonts/og')
    for (const font of [
      'SpaceGrotesk-Bold',
      'SpaceMono-Regular',
      'SpaceMono-Bold',
      'Inter-Regular',
    ]) {
      expect(files).toContain(`${font}.ttf`)
      const head = readFileSync(`src/lib/fonts/og/${font}.ttf`).readUInt32BE(0)
      expect(head).toBe(0x00010000)
    }
    for (const license of ['SpaceGrotesk-OFL.txt', 'SpaceMono-OFL.txt', 'Inter-OFL.txt'])
      expect(files).toContain(license)
  })

  it('carrega sem rede', async () => {
    const source = readFileSync('src/lib/seo/ogFonts.ts', 'utf8')
    expect(source).not.toMatch(/fetch\(|https?:/)
    const fonts = await OG_FONTS
    expect(fonts.map(({ name, weight }) => `${name} ${weight}`).sort()).toEqual([
      'Inter 400',
      'Space Grotesk 700',
      'Space Mono 400',
      'Space Mono 700',
    ])
  })
})

describe('rotas de imagem', () => {
  it.each(routing.locales)('a imagem padrão em %s é um PNG de 1200 por 630', async (locale) => {
    const route = await import('../../app/[locale]/opengraph-image')
    expect(route.size).toEqual({ width: 1200, height: 630 })
    expect(route.contentType).toBe('image/png')
    const response = await route.default({ params: Promise.resolve({ locale }) })
    expect(await pngSize(response)).toEqual(OG_SIZE)
  })

  it('o alt das imagens vem de Seo.Og, no idioma padrão, porque o alt do arquivo é um só', async () => {
    const home = await import('../../app/[locale]/opengraph-image')
    const post = await import('../../app/[locale]/journal/[slug]/opengraph-image')
    expect(home.alt).toBe(messages[routing.defaultLocale].Seo.Og.Alt)
    expect(post.alt).toBe(messages[routing.defaultLocale].Seo.Og.PostAlt)
    expect(pt.Seo.Og.Alt).not.toBe(en.Seo.Og.Alt)
    expect(pt.Seo.Og.PostAlt).not.toBe(en.Seo.Og.PostAlt)
  })

  it('a imagem padrão é gerada no build para cada idioma', async () => {
    const route = await import('../../app/[locale]/opengraph-image')
    expect(route.generateStaticParams()).toEqual(routing.locales.map((locale) => ({ locale })))
  })

  it('a imagem do post é um PNG de 1200 por 630', async () => {
    const route = await import('../../app/[locale]/journal/[slug]/opengraph-image')
    const response = await route.default({
      params: Promise.resolve({ locale: 'pt', slug: getPostSlugs()[0] }),
    })
    expect(await pngSize(response)).toEqual(OG_SIZE)
  })

  it('só os posts publicados ganham imagem, nos dois idiomas', async () => {
    const route = await import('../../app/[locale]/journal/[slug]/opengraph-image')
    expect(route.dynamicParams).toBe(false)
    const params = route.generateStaticParams()
    expect(params).toHaveLength(getPostSlugs().length * routing.locales.length)
    for (const { slug } of params) expect(getPostSlugs()).toContain(slug)
  })

  it('um slug que não existe responde 404 e fica fora dos params', async () => {
    const slug = 'nao-existe'
    vi.resetModules()
    const { createJournal } = await import('../../features/journal/posts')
    vi.doMock('../../features/journal/posts', () =>
      createJournal('src/features/journal/fixtures/ok'),
    )
    const route = await import('../../app/[locale]/journal/[slug]/opengraph-image')
    expect(route.generateStaticParams().map((item) => item.slug)).not.toContain(slug)
    expect(route.generateStaticParams().map((item) => item.slug)).toContain('primeiro')
    await expect(
      route.default({ params: Promise.resolve({ locale: 'pt', slug }) }),
    ).rejects.toMatchObject({ digest: expect.stringContaining('404') })
    vi.doUnmock('../../features/journal/posts')
    vi.resetModules()
  })
})

describe('espaçamento da imagem', () => {
  const source = readFileSync('src/lib/seo/ogImage.tsx', 'utf8')

  it('padding, margin e gap vêm de colors.space, sem número solto como 56px ou 1px', () => {
    const literal =
      /\b(?:padding|margin|gap|rowGap|columnGap)\w*\s*:\s*(?:['"`][^'"`]*\d+(?:px)?\b[^'"`]*['"`]|-?\d)/g
    expect(source.match(literal) ?? []).toEqual([])
  })

  it('o teste pega os valores soltos que a tabela não aceita', () => {
    const literal =
      /\b(?:padding|margin|gap|rowGap|columnGap)\w*\s*:\s*(?:['"`][^'"`]*\d+(?:px)?\b[^'"`]*['"`]|-?\d)/
    expect(literal.test("padding: '56px 64px'")).toBe(true)
    expect(literal.test("padding: '1px 8px'")).toBe(true)
    expect(literal.test('gap: 20')).toBe(true)
    expect(literal.test('gap: colors.space(4)')).toBe(false)
  })
})
