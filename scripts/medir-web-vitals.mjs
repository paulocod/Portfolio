import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { parseArgs } from '../src/perf/args.ts'
import { clsOf, formatMetrics, inpOf, lcpOf, median } from '../src/perf/vitals.ts'

const PROFILES = {
  mobile: {
    context: {
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    },
    network: { latency: 150, down: 204800, up: 96000 },
    cpu: 4,
  },
  desktop: {
    context: { viewport: { width: 1350, height: 940 } },
    network: { latency: 40, down: 1310720, up: 1310720 },
    cpu: 1,
  },
}

const SETTLE_MS = 3000

const collector = () => {
  const data = { lcp: [], shifts: [], events: [], fcp: null }
  window.__vitals = data
  const watch = (type, onEntry, extra = {}) => {
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) onEntry(entry)
      }).observe({ type, buffered: true, ...extra })
    } catch {
      return
    }
  }
  watch('largest-contentful-paint', (entry) => data.lcp.push({ startTime: entry.startTime }))
  watch('layout-shift', (entry) =>
    data.shifts.push({
      startTime: entry.startTime,
      value: entry.value,
      hadRecentInput: entry.hadRecentInput,
      nodes: (entry.sources ?? []).map((source) => {
        const node = source.node?.nodeType === 3 ? source.node.parentElement : source.node
        if (!node) return '?'
        const name = typeof node.className === 'string' ? node.className.trim().split(/\s+/)[0] : ''
        return `${node.nodeName.toLowerCase()}${name ? `.${name}` : ''}`
      }),
    }),
  )
  watch(
    'event',
    (entry) => data.events.push({ interactionId: entry.interactionId, duration: entry.duration }),
    { durationThreshold: 16 },
  )
  watch('paint', (entry) => {
    if (entry.name === 'first-contentful-paint') data.fcp = entry.startTime
  })
}

const snapshot = (page) => page.evaluate(() => structuredClone(window.__vitals))

const press = async (page, selector, touch, report) => {
  const target = page.locator(selector).first()
  if ((await target.count()) === 0 || !(await target.isVisible())) {
    report.faltaram.push(selector)
    return false
  }
  if (touch) await target.tap()
  else await target.click()
  report.feitas += 1
  await page.waitForTimeout(250)
  return true
}

const interact = async (page, touch) => {
  const report = { feitas: 0, faltaram: [] }
  if (touch) {
    if (await press(page, '.mobile-menu__opener button', true, report)) {
      await press(page, '.mobile-menu__footer .theme-toggle', true, report)
      await press(page, '.mobile-menu__footer .motion-toggle', true, report)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(250)
    }
  } else {
    await press(page, '.theme-toggle', false, report)
    await press(page, '.theme-toggle', false, report)
    await press(page, '.motion-toggle', false, report)
    await press(page, '.motion-toggle', false, report)
  }
  for (let count = 0; count < 3; count += 1) {
    await page.keyboard.press('Tab')
    await page.waitForTimeout(120)
  }
  return report
}

const measure = async (browser, profile, url, { throttle, paused }) => {
  const context = await browser.newContext(profile.context)
  try {
    const page = await context.newPage()
    const session = await context.newCDPSession(page)
    await session.send('Network.setCacheDisabled', { cacheDisabled: true })
    if (throttle) {
      await session.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: profile.network.latency,
        downloadThroughput: profile.network.down,
        uploadThroughput: profile.network.up,
      })
      await session.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu })
    }
    await page.addInitScript(collector)
    if (paused) await page.addInitScript(() => localStorage.setItem('pc-motion', 'reduced'))
    await page.goto(url, { waitUntil: 'load', timeout: 60000 })
    await page.waitForTimeout(SETTLE_MS)
    const settled = await snapshot(page)
    const interacoes = await interact(page, Boolean(profile.context.hasTouch))
    await page.waitForTimeout(500)
    const final = await snapshot(page)
    return {
      fcp: final.fcp,
      lcp: lcpOf(settled.lcp),
      cls: clsOf(final.shifts),
      inp: inpOf(final.events),
      shifts: final.shifts.filter((shift) => !shift.hadRecentInput),
      interacoes,
    }
  } finally {
    await context.close()
  }
}

const compact = (values) => values.filter((value) => value !== null)

const main = async () => {
  const options = parseArgs(process.argv.slice(2))
  const browser = await chromium.launch()
  const summaries = []
  const raw = []
  let failures = 0
  try {
    for (const name of options.profiles) {
      const profile = PROFILES[name]
      if (!profile) throw new Error(`Perfil desconhecido: ${name}`)
      for (const path of options.pages) {
        const runs = []
        for (let run = 0; run < options.runs; run += 1) {
          try {
            const result = await measure(browser, profile, `${options.base}${path}`, options)
            runs.push(result)
            if (result.interacoes.faltaram.length > 0) {
              process.stderr.write(
                `AVISO ${name} ${path}: faltaram ${result.interacoes.faltaram.join(', ')}\n`,
              )
            }
          } catch (error) {
            failures += 1
            runs.push({ erro: String(error.message ?? error) })
            process.stderr.write(
              `FALHA ${name} ${path} rodada ${run + 1}: ${error.message ?? error}\n`,
            )
          }
        }
        const good = runs.filter((run) => !run.erro)
        raw.push({ profile: name, page: path, runs })
        summaries.push({
          page: path,
          profile: name,
          runs: good.length,
          fcp: median(compact(good.map((run) => run.fcp))),
          lcp: median(compact(good.map((run) => run.lcp))),
          cls: median(compact(good.map((run) => run.cls))),
          inp: median(compact(good.map((run) => run.inp))),
        })
        process.stderr.write(`${name} ${path}\n`)
      }
    }
  } finally {
    await browser.close()
  }
  process.stdout.write(`${formatMetrics(summaries)}\n`)
  if (options.json) {
    writeFileSync(
      options.json,
      `${JSON.stringify({ date: new Date().toISOString(), options, raw, summaries }, null, 2)}\n`,
    )
  }
  if (failures > 0) process.exitCode = 1
}

main().catch((error) => {
  process.stderr.write(`${error.stack ?? error}\n`)
  process.exit(1)
})
