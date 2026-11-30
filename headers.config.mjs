export const staticAssetPaths = ['/imgs/:path*', '/icons/:path*']

export const staticAssetCache = 'public, max-age=86400, stale-while-revalidate=604800'

export const headers = async () => [
  {
    source: '/(.*)',
    headers: [{ key: 'Referrer-Policy', value: 'origin-when-cross-origin' }],
  },
  ...staticAssetPaths.map((source) => ({
    source,
    headers: [{ key: 'Cache-Control', value: staticAssetCache }],
  })),
]
