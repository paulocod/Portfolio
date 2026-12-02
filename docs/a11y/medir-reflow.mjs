import { chromium } from 'playwright'
import { BASE, pickRoutes, routesFromSitemap, settle } from './rotas.mjs'

const WIDTHS = [
  { width: 1440, height: 900, scales: [100, 150, 200] },
  { width: 1024, height: 768, scales: [100, 150, 200] },
  { width: 768, height: 1024, scales: [100, 150, 200] },
  { width: 390, height: 844, scales: [100, 150, 200] },
  { width: 720, height: 450, scales: [100] },
  { width: 320, height: 256, scales: [100] },
]

const SPACING = `*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}`

const measure = () => {
  const root = document.documentElement
  const width = root.clientWidth
  const contained = (el) => {
    for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.overflowX !== 'visible' || style.position === 'fixed') return true
    }
    return false
  }
  const label = (el) =>
    `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}` : ''}`
  const all = [...document.body.querySelectorAll('*')]
  const outside = all.filter((el) => {
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return false
    if (getComputedStyle(el).position === 'fixed') return false
    return (rect.right > width + 1 || rect.left < -1) && !contained(el)
  })
  const beyond = all.filter((el) => {
    const rect = el.getBoundingClientRect()
    return rect.width > 0 && rect.right > width + 1 && getComputedStyle(el).position !== 'fixed'
  })
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const texts = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.trim()) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const rect = range.getBoundingClientRect()
    const parent = node.parentElement
    if (rect.right > width + 1 && getComputedStyle(parent).position !== 'fixed') {
      if (!contained(parent) || parent === document.body)
        texts.push(`${label(parent)}"${node.textContent.trim().slice(0, 24)}"`)
    }
  }
  const roots = (outside.length ? outside : beyond)
    .filter((el, _, list) => !list.includes(el.parentElement))
    .map(label)
  const clipped = all
    .filter((el) => {
      const style = getComputedStyle(el)
      if (style.overflowX !== 'hidden' && style.overflowX !== 'clip') return false
      if (el.closest('[aria-hidden="true"]')) return false
      if (el.clientWidth <= 2 || style.clipPath !== 'none' || style.clip !== 'auto') return false
      if (el.scrollWidth <= el.clientWidth + 1) return false
      return [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    })
    .map(label)
  const short = [
    ...document.body.querySelectorAll(
      'a, button, time, [class*="tag"], [class*="chip"], [class*="number"], h2 > span, .mobile-menu__number',
    ),
  ].filter((el) => {
    const text = el.textContent.trim()
    if (!text || /\s/.test(text) || text.length > 12 || el.children.length > 0) return false
    const rect = el.getBoundingClientRect()
    if (rect.width === 0 || el.closest('[aria-hidden="true"]')) return false
    const style = getComputedStyle(el)
    if (style.clipPath !== 'none' || rect.width <= 2) return false
    const size = Number.parseFloat(style.fontSize)
    const line = style.lineHeight === 'normal' ? size * 1.2 : Number.parseFloat(style.lineHeight)
    const range = document.createRange()
    range.selectNodeContents(el)
    return range.getBoundingClientRect().height > line * 1.6
  })
  const broken = short.map((el) => `${label(el)}"${el.textContent.trim()}"`)
  return {
    broken: [...new Set(broken)].slice(0, 6),
    overflow: root.scrollWidth - width,
    roots: [...new Set([...roots, ...texts])].slice(0, 6),
    clipped: [...new Set(clipped)].slice(0, 6),
  }
}

const routes = pickRoutes(await routesFromSitemap(), process.argv[2])
const browser = await chromium.launch()
const failures = []
let checks = 0
for (const size of WIDTHS) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    reducedMotion: 'reduce',
    colorScheme: 'dark',
  })
  const page = await context.newPage()
  for (const route of routes) {
    await page.goto(`${BASE}${route}`, { waitUntil: 'load' })
    await page.waitForTimeout(300)
    for (const scale of size.scales) {
      for (const spacing of [false, true]) {
        await page.evaluate(
          ([s, css]) => {
            document.documentElement.style.fontSize = `${s}%`
            let tag = document.getElementById('a11y-spacing')
            if (css && !tag) {
              tag = document.createElement('style')
              tag.id = 'a11y-spacing'
              tag.textContent = css
              document.head.append(tag)
            }
            if (!css && tag) tag.remove()
          },
          [scale, spacing ? SPACING : ''],
        )
        await settle(page)
        const result = await page.evaluate(measure)
        checks += 1
        if (result.overflow > 0 || result.clipped.length > 0 || result.broken.length > 0) {
          failures.push({ route, width: size.width, scale, spacing, ...result })
        }
      }
    }
  }
  await context.close()
}
await browser.close()
for (const f of failures) {
  process.stdout.write(
    `${f.route} ${f.width}px fonte ${f.scale}%${f.spacing ? ' +1.4.12' : ''}: rolagem ${f.overflow}px ${f.roots.join(' ')}${f.clipped.length ? ` cortado: ${f.clipped.join(' ')}` : ''}${f.broken.length ? ` palavra quebrada: ${f.broken.join(' ')}` : ''}\n`,
  )
}
process.stdout.write(
  `${checks} medições, ${failures.length} com rolagem horizontal, corte ou palavra curta quebrada\n`,
)
