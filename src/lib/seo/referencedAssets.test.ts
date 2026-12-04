import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import manifest from '@/app/manifest'
import { localizedMetadata } from '@/lib/i18n/localizedMetadata'
import { routing } from '@/lib/i18n/routing'
import { siteUrl } from '@/lib/utils/siteUrl'
import { personJsonLd } from './jsonLd'

const OLD_SITE_FILES = ['/manifest.json', '/imgs/grid-home.svg', '/imgs/grid-footer.svg']

const LOCALE_PREFIX = new RegExp(`^/(?:${routing.locales.join('|')})(?=/|$)`)

const pathOf = (url: string) => new URL(url, siteUrl).pathname

const servedFrom = (path: string) => {
  const route = path.replace(LOCALE_PREFIX, '')
  return [
    `public${path}`,
    `src/app${path}`,
    `src/app/[locale]${route}.tsx`,
    `src/app/[locale]${route}.ts`,
  ].find((file) => existsSync(file))
}

const urlsOf = (images: unknown): string[] =>
  (Array.isArray(images) ? images : images ? [images] : []).map((image) =>
    typeof image === 'string' || image instanceof URL ? String(image) : String(image.url),
  )

const metadataImages = async () => {
  const urls: string[] = []
  for (const locale of routing.locales) {
    const metadata = await localizedMetadata(Promise.resolve({ locale }), '', { key: 'home' })
    urls.push(...urlsOf(metadata.openGraph?.images), ...urlsOf(metadata.twitter?.images))
    urls.push(String(personJsonLd(locale).image))
  }
  return urls.map(pathOf)
}

const conventionIcons = ['/favicon.ico', '/icon.svg', '/apple-icon.png']

describe('arquivos citados pelo manifest e pelos metadados', () => {
  const manifestIcons = (manifest().icons ?? []).map((icon) => pathOf(icon.src))

  it('todo ícone do manifest existe no disco', () => {
    expect(manifestIcons.length).toBeGreaterThan(0)
    for (const path of manifestIcons) expect(servedFrom(path), path).toBeDefined()
  })

  it('os ícones por convenção do Next existem na raiz de app', () => {
    for (const path of conventionIcons) expect(servedFrom(path), path).toBeDefined()
  })

  it('toda imagem de Open Graph, Twitter e JSON-LD tem arquivo ou rota', async () => {
    const paths = await metadataImages()
    expect(paths.length).toBeGreaterThan(0)
    for (const path of paths) expect(servedFrom(path), path).toBeDefined()
  })

  it('nenhum ícone do manifest ou de convenção é o manifest ou o grid do site antigo', () => {
    for (const path of [...manifestIcons, ...conventionIcons]) {
      expect(OLD_SITE_FILES).not.toContain(path)
    }
  })
})
