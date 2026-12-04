import { expect, type Page, test } from 'playwright/test'
import { hydrated } from './hydration'

const ROUTES = ['/pt', '/pt/sobre', '/pt/experiencia', '/pt/projetos', '/pt/contato', '/pt/journal']

const running = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => animation.playState === 'running')
      .map((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target as Element | null
        return `${target?.tagName.toLowerCase()}.${target?.className} ${(animation as CSSAnimation).animationName ?? 'transition'}`
      }),
  )

test.describe('com o sistema pedindo menos movimento', () => {
  test.use({ reducedMotion: 'reduce' })

  for (const route of ROUTES) {
    test(`${route} não tem animação rodando`, async ({ page }) => {
      await page.goto(route)
      await hydrated(page.locator('[data-toggle="theme"]:visible').first())
      await page.waitForTimeout(600)
      expect(await running(page)).toEqual([])
    })
  }
})

test.describe('com o botão de pausa do site', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('a Home anima por padrão e para ao parar as animações', async ({ page }) => {
    await page.goto('/pt')
    const pause = page.getByRole('button', { name: /animações/i }).first()
    await hydrated(pause)
    await page.waitForTimeout(600)
    expect((await running(page)).length).toBeGreaterThan(0)
    await pause.click()
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced')
    await page.waitForTimeout(600)
    expect(await running(page)).toEqual([])
  })
})
