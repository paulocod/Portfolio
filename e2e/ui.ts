import type { Page } from 'playwright/test'
import themeEn from '../src/messages/en/Theme.json' with { type: 'json' }
import layout from '../src/messages/pt/Layout.json' with { type: 'json' }
import themePt from '../src/messages/pt/Theme.json' with { type: 'json' }

const THEME_LABEL = new RegExp(`^(${themePt.Label}|${themeEn.Label})$`)

export const themeToggle = (page: Page) => page.getByRole('button', { name: THEME_LABEL }).first()

export const openMenuButton = (page: Page) => page.getByRole('button', { name: layout.MenuOpen })

export const menuDialog = (page: Page) => page.getByRole('dialog', { name: layout.MenuLabel })

export const settled = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      }),
  )
