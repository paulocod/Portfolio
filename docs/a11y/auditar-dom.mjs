import { chromium } from 'playwright'
import { BASE, pickRoutes, routesFromSitemap } from './rotas.mjs'

const PROFILES = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, target: 24 },
  { name: 'tablet', viewport: { width: 768, height: 1024 }, target: 24, hasTouch: true },
  {
    name: 'mobile',
    viewport: { width: 390, height: 844 },
    target: 44,
    hasTouch: true,
    isMobile: true,
  },
]

const THEMES = ['dark', 'light']

const inspect = (targetMin) => {
  const parse = (value) => {
    const rgb = /rgba?\(([\d.]+),?\s*([\d.]+),?\s*([\d.]+)(?:,?\s*\/?\s*([\d.]+))?\)/.exec(value)
    if (rgb)
      return [
        Number(rgb[1]),
        Number(rgb[2]),
        Number(rgb[3]),
        rgb[4] === undefined ? 1 : Number(rgb[4]),
      ]
    const srgb = /color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/.exec(value)
    if (srgb)
      return [
        srgb[1] * 255,
        srgb[2] * 255,
        srgb[3] * 255,
        srgb[4] === undefined ? 1 : Number(srgb[4]),
      ]
    return null
  }
  const blend = (top, bottom) => {
    const a = top[3]
    return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1)
  }
  const lum = (c) => {
    const ch = (v) => {
      const s = v / 255
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * ch(c[0]) + 0.7152 * ch(c[1]) + 0.0722 * ch(c[2])
  }
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
    return (x + 0.05) / (y + 0.05)
  }
  const backgroundOf = (el) => {
    const layers = []
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.backgroundImage !== 'none' && !style.backgroundImage.startsWith('radial-gradient'))
        layers.push(null)
      const color = parse(style.backgroundColor)
      if (color && color[3] > 0) {
        layers.push(color)
        if (color[3] === 1) break
      }
    }
    if (layers.includes(null)) return { color: null }
    let result = parse(getComputedStyle(document.body).backgroundColor) ?? [255, 255, 255, 1]
    for (const layer of layers.reverse()) result = blend(layer, result)
    return { color: result }
  }
  const label = (el) =>
    `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/)[0]}` : ''}`
  const visible = (el) => {
    const rect = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    return (
      rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none'
    )
  }
  const clipped = (el) => {
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (
        style.clipPath === 'inset(50%)' ||
        (node.getBoundingClientRect().width <= 1 && style.overflow === 'hidden')
      )
        return true
    }
    return false
  }
  const effectiveOpacity = (el) => {
    let value = 1
    for (let node = el; node; node = node.parentElement)
      value *= Number(getComputedStyle(node).opacity)
    return value
  }

  const issues = []
  const notes = []
  const push = (list, kind, detail) => list.push(`${kind}: ${detail}`)

  const html = document.documentElement
  const prefix = location.pathname.split('/')[1]
  if (html.lang !== prefix) push(issues, 'idioma', `html lang="${html.lang}" em /${prefix}`)

  const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"]')].filter(
    (h) => !h.closest('[aria-hidden="true"]') && (visible(h) || clipped(h)),
  )
  const h1 = headings.filter((h) => h.tagName === 'H1')
  if (h1.length !== 1) push(issues, 'títulos', `${h1.length} h1`)
  let last = 0
  for (const h of headings) {
    const level = Number(h.getAttribute('aria-level') ?? h.tagName.slice(1))
    if (last && level > last + 1)
      push(issues, 'títulos', `salto h${last}→h${level} em "${h.textContent.trim().slice(0, 40)}"`)
    if (h.closest('summary,button'))
      push(
        issues,
        'títulos',
        `título dentro de ${h.closest('summary,button').tagName.toLowerCase()}: "${h.textContent.trim().slice(0, 30)}"`,
      )
    last = level
  }

  const mains = document.querySelectorAll('main')
  if (mains.length !== 1) push(issues, 'landmarks', `${mains.length} main`)
  const navs = [...document.querySelectorAll('nav')].filter(visible)
  const names = navs.map(
    (n) =>
      n.getAttribute('aria-label') ??
      document.getElementById(n.getAttribute('aria-labelledby') ?? '')?.textContent ??
      '',
  )
  for (const [i, n] of navs.entries())
    if (!names[i]) push(issues, 'landmarks', `nav sem nome (${label(n)})`)
  const dupNames = names.filter((n, i) => n && names.indexOf(n) !== i)
  if (dupNames.length) push(issues, 'landmarks', `nav com nome repetido: ${dupNames.join(', ')}`)
  notes.push(
    `navs: ${names.map((n, i) => `${n}${navs[i].querySelector('[aria-current]') ? ' [aria-current]' : ''}`).join(' | ')}`,
  )

  const ids = [...document.querySelectorAll('[id]')].map((el) => el.id)
  const dupIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))]
  if (dupIds.length) push(issues, 'ids', `duplicados: ${dupIds.join(', ')}`)

  for (const img of document.querySelectorAll('img')) {
    if (!img.hasAttribute('alt')) push(issues, 'imagem', `sem alt: ${img.src.slice(-40)}`)
  }
  for (const svg of document.querySelectorAll('svg')) {
    if (svg.closest('[aria-hidden="true"]')) continue
    if (!svg.getAttribute('role') && !svg.getAttribute('aria-label') && !svg.querySelector('title'))
      push(issues, 'imagem', `svg sem aria-hidden nem nome em ${label(svg.parentElement)}`)
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const jp = /[぀-ヿ㐀-鿿]/
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!jp.test(node.textContent) || node.parentElement.closest('script, style')) continue
    const lang = node.parentElement.closest('[lang]')?.getAttribute('lang')
    if (lang !== 'ja' && !node.parentElement.closest('[aria-hidden="true"]'))
      push(issues, 'idioma', `japonês sem lang="ja": "${node.textContent.trim().slice(0, 20)}"`)
  }

  const nameOf = (el) => {
    const by = el.getAttribute('aria-labelledby')
    if (by)
      return by
        .split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent ?? '')
        .join(' ')
    const aria = el.getAttribute('aria-label')
    if (aria) return aria
    const clone = el.cloneNode(true)
    for (const hidden of clone.querySelectorAll('[aria-hidden="true"]')) hidden.remove()
    for (const img of clone.querySelectorAll('img')) img.replaceWith(img.alt)
    return clone.textContent
  }
  const norm = (s) =>
    s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
  const controls = [
    ...document.querySelectorAll(
      'a[href],button,summary,[role="button"],input,select,textarea,[tabindex]',
    ),
  ].filter(
    (el) =>
      visible(el) &&
      el.getAttribute('tabindex') !== '-1' &&
      !el.closest('[aria-hidden="true"]') &&
      !el.closest('[inert]'),
  )
  for (const el of controls) {
    const name = norm(nameOf(el))
    if (!name && el.tagName !== 'INPUT') push(issues, 'nome', `sem nome acessível: ${label(el)}`)
    const labelled = el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby')
    const shown = labelled ? norm(el.textContent ?? '') : ''
    if (shown && name && !name.includes(shown))
      push(issues, '2.5.3', `${label(el)} mostra "${shown}" e se chama "${name}"`)
    if (Number(el.getAttribute('tabindex')) > 0)
      push(issues, 'tabindex', `positivo em ${label(el)}`)
  }
  for (const chip of document.querySelectorAll(
    '.ui-chip, .ui-view-toggle button, [class*="view-toggle"] button',
  )) {
    if (!chip.hasAttribute('aria-pressed') && chip.tagName === 'BUTTON')
      push(issues, 'estado', `${label(chip)} sem aria-pressed`)
  }

  const targets = []
  const boxes = controls.map((el) => ({ el, rect: el.getBoundingClientRect() }))
  const small = (rect) => rect.width < targetMin - 0.5 || rect.height < targetMin - 0.5
  const center = (rect) => [rect.left + rect.width / 2, rect.top + rect.height / 2]
  const gap = (point, rect) =>
    Math.hypot(
      Math.max(rect.left - point[0], 0, point[0] - rect.right),
      Math.max(rect.top - point[1], 0, point[1] - rect.bottom),
    )
  const spaced = (rect, self) => {
    const c = center(rect)
    return boxes.every(({ el, rect: other }) => {
      if (el === self || el.contains(self) || self.contains(el)) return true
      if (small(other)) {
        const o = center(other)
        return Math.hypot(c[0] - o[0], c[1] - o[1]) >= 24
      }
      return gap(c, other) >= 12
    })
  }
  for (const el of controls) {
    if (el.closest('[inert]')) continue
    const rect = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    const inline =
      style.display === 'inline' &&
      el.closest('p, li, dd, figcaption, td') &&
      el.closest('p, li, dd, figcaption, td').textContent.trim().length >
        el.textContent.trim().length + 2
    if (inline || clipped(el)) continue
    if (!small(rect)) continue
    const exempt = targetMin === 24 && spaced(rect, el)
    if (!exempt)
      targets.push(
        `${label(el)} "${norm(nameOf(el)).slice(0, 24)}" ${Math.round(rect.width)}x${Math.round(rect.height)}`,
      )
  }

  const contrast = []
  const outline = []
  const textWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const seen = new Set()
  for (let node = textWalker.nextNode(); node; node = textWalker.nextNode()) {
    const el = node.parentElement
    if (!node.textContent.trim() || seen.has(el)) continue
    seen.add(el)
    if (!visible(el) || clipped(el) || el.closest('svg')) continue
    const style = getComputedStyle(el)
    const fg = parse(style.color)
    if (!fg) continue
    const decorative = el.closest('[aria-hidden="true"]')
    if (fg[3] === 0) {
      const stroke = parse(style.webkitTextStrokeColor)
      const behind = backgroundOf(el).color
      const strokeRatio = stroke && behind ? ratio(blend(stroke, behind), behind).toFixed(2) : '?'
      if (style.webkitTextStrokeWidth !== '0px')
        outline.push(
          `${label(el)} "${node.textContent.trim().slice(0, 20)}" traço ${style.webkitTextStrokeWidth} ${strokeRatio}:1${decorative ? ' aria-hidden' : ''}`,
        )
      continue
    }
    if (effectiveOpacity(el) < 0.99) continue
    const { color: bg } = backgroundOf(el)
    if (!bg) continue
    const value = ratio(blend(fg, bg), bg)
    const size = Number.parseFloat(style.fontSize)
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700)
    const need = large ? 3 : 4.5
    if (value < need)
      contrast.push(
        `${label(el)} "${node.textContent.trim().slice(0, 24)}" ${value.toFixed(2)}:1 (precisa ${need})${decorative ? ' aria-hidden' : ''} ${style.color} em rgb(${bg.slice(0, 3).map(Math.round).join(',')})`,
      )
  }

  const borders = []
  for (const el of controls) {
    const style = getComputedStyle(el)
    if (Number.parseFloat(style.borderTopWidth) === 0 || style.borderTopStyle === 'none') continue
    const border = parse(style.borderTopColor)
    const outer = el.parentElement ? backgroundOf(el.parentElement).color : null
    if (!border || !outer || border[3] === 0) continue
    const own = parse(style.backgroundColor)
    const filled = own && own[3] === 1 && ratio(own, outer) >= 3
    const value = ratio(blend(border, outer), outer)
    if (value < 3 && !filled) borders.push(`${label(el)} borda ${value.toFixed(2)}:1`)
  }

  return { issues, notes, targets, contrast, outline, borders }
}

const routes = pickRoutes(await routesFromSitemap(), process.argv[2])
const browser = await chromium.launch()
const totals = { issues: 0, targets: 0, contrast: 0, borders: 0 }
const out = (line) => process.stdout.write(`${line}\n`)
for (const profile of PROFILES) {
  for (const theme of THEMES) {
    const context = await browser.newContext({
      viewport: profile.viewport,
      hasTouch: profile.hasTouch,
      isMobile: profile.isMobile,
      colorScheme: theme,
      reducedMotion: 'reduce',
    })
    await context.addInitScript((t) => localStorage.setItem('pc-theme', t), theme)
    const page = await context.newPage()
    for (const route of routes) {
      await page.goto(`${BASE}${route}`, { waitUntil: 'load' })
      await page.waitForTimeout(400)
      const result = await page.evaluate(inspect, profile.target)
      const head = `[${profile.name} ${theme}] ${route}`
      const lists =
        theme === 'dark' ? ['issues', 'targets', 'contrast', 'borders'] : ['contrast', 'borders']
      for (const key of lists) {
        for (const line of result[key]) out(`${head} ${key}: ${line}`)
        totals[key] += result[key].length
      }
      if (profile.name === 'desktop') {
        if (theme === 'dark') for (const line of result.notes) out(`${head} nota: ${line}`)
        for (const line of result.outline) out(`${head} contorno: ${line}`)
      }
    }
    await context.close()
  }
}
await browser.close()
out(`total: ${JSON.stringify(totals)}`)
