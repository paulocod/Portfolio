import type { MetadataRoute } from 'next'
import { readBrandColors } from '../lib/seo/brand'
import { messages } from '../messages'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  const { background } = readBrandColors()
  const seo = messages.pt.Seo
  return {
    name: seo.SiteName,
    short_name: seo.SiteName,
    description: seo.Og.Tagline,
    start_url: '/',
    display: 'standalone',
    theme_color: background,
    background_color: background,
    icons: (['any', 'maskable'] as const).flatMap((purpose) =>
      [192, 512].map((size) => ({
        src: `/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: 'image/png',
        purpose,
      })),
    ),
  }
}
