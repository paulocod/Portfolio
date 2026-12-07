import { expect, test } from 'playwright/test'

const INSIGHTS = '/_vercel/insights'
const SPEED_INSIGHTS = '/_vercel/speed-insights'

test('a página mede a velocidade pelo Speed Insights e não carrega o Web Analytics', async ({
  page,
}) => {
  const requested: string[] = []
  page.on('request', (request) => requested.push(new URL(request.url()).pathname))
  await page.goto('/pt')
  await page.waitForLoadState('networkidle')
  expect(requested.some((path) => path.startsWith(SPEED_INSIGHTS))).toBe(true)
  expect(requested.filter((path) => path.startsWith(INSIGHTS))).toEqual([])
})
