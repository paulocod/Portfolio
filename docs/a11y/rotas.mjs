export const BASE = process.env.A11Y_BASE ?? 'http://localhost:3934'

export const routesFromSitemap = async () => {
  const xml = await (await fetch(`${BASE}/sitemap.xml`)).text()
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc).pathname)
  const unique = [...new Set(paths)].sort()
  return [...unique, '/pt/rota-inexistente', '/en/rota-inexistente']
}

export const pickRoutes = (all, filter) => (filter ? all.filter((r) => r.includes(filter)) : all)

export const settle = async (page) => {
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
}
