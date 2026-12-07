import { expect, test } from 'playwright/test'
import projects from '../src/messages/pt/Projects.json' with { type: 'json' }
import { hydrated } from './hydration'
import { settled, themeToggle } from './ui'

const link = (page: import('playwright/test').Page) =>
  page.getByRole('link', { name: new RegExp(`^${projects.Links.Repository}`) }).first()

test.describe('com movimento', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('o botão de link sobe e vai para a esquerda no hover e tem sombra', async ({ page }) => {
    await page.goto('/pt/projetos')
    await hydrated(themeToggle(page))
    const button = link(page)
    await button.scrollIntoViewIfNeeded()
    const before = await button.boundingBox()
    await button.hover()
    await settled(page)
    await page.waitForTimeout(250)
    const after = await button.boundingBox()
    expect(after?.x).toBeLessThan(before?.x ?? 0)
    expect(after?.y).toBeLessThan(before?.y ?? 0)
    expect(await button.evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe('none')
  })

  test('ao pressionar, o botão de link volta para o lugar e perde a sombra', async ({ page }) => {
    await page.goto('/pt/projetos')
    await hydrated(themeToggle(page))
    const button = link(page)
    await button.scrollIntoViewIfNeeded()
    const before = await button.boundingBox()
    await button.hover()
    await page.mouse.down()
    await page.waitForTimeout(250)
    const pressed = await button.boundingBox()
    expect(pressed?.x).toBeGreaterThan(before?.x ?? 0)
    const shadow = await button.evaluate((element) => getComputedStyle(element).boxShadow)
    expect(shadow.replaceAll('rgba(0, 0, 0, 0) 0px 0px 0px 0px', '').replaceAll(/[,\s]/g, '')).toBe(
      '',
    )
    await page.mouse.up()
  })
})

test.describe('com o sistema pedindo menos movimento', () => {
  test.use({ reducedMotion: 'reduce' })

  test('o botão de link não se move no hover', async ({ page }) => {
    await page.goto('/pt/projetos')
    await hydrated(themeToggle(page))
    const button = link(page)
    await button.scrollIntoViewIfNeeded()
    const before = await button.boundingBox()
    await button.hover()
    await page.waitForTimeout(250)
    expect(await button.boundingBox()).toEqual(before)
  })
})
