import { expect, test } from 'playwright/test'
import { hydrated } from './hydration'

test('o artigo com vídeo troca a capa pelo player sem cookies depois do clique', async ({
  page,
}) => {
  await page.route('https://www.youtube-nocookie.com/**', (route) => route.abort())
  await page.goto('/pt/journal/observabilidade-na-pratica')

  const play = page.getByRole('link', { name: /^Assistir ao vídeo:/ })
  await hydrated(play)
  await expect(page.locator('iframe')).toHaveCount(0)
  await play.click()

  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}/,
  )
})
