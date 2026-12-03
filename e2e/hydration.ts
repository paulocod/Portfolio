import { expect, type Locator } from 'playwright/test'

export const hydrated = async (locator: Locator): Promise<void> => {
  await expect
    .poll(() =>
      locator.evaluate((element) =>
        Object.keys(element).some((key) => key.startsWith('__reactProps$')),
      ),
    )
    .toBe(true)
}
