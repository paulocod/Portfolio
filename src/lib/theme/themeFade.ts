export const THEME_FADE_MS = 200

let fadeTimer: ReturnType<typeof setTimeout> | undefined

export const startThemeFade = (doc: Document) => {
  clearTimeout(fadeTimer)
  doc.documentElement.dataset.themeFade = 'on'
  fadeTimer = setTimeout(() => {
    Reflect.deleteProperty(doc.documentElement.dataset, 'themeFade')
  }, THEME_FADE_MS)
}
