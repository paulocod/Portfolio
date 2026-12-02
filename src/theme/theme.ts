export type Theme = 'dark' | 'light'

export const THEME_KEY = 'pc-theme'

export const SYSTEM_LIGHT_QUERY = '(prefers-color-scheme: light)'

export const resolveTheme = (stored: string | null, prefersLight = false): Theme => {
  if (stored === 'light' || stored === 'dark') return stored
  return prefersLight ? 'light' : 'dark'
}

export const nextTheme = (theme: Theme): Theme => (theme === 'dark' ? 'light' : 'dark')

export const prefersLightOf = (win: Window) => (): boolean => {
  try {
    return win.matchMedia(SYSTEM_LIGHT_QUERY).matches
  } catch {
    return false
  }
}

export const themeBootScript = `(function(){var t='dark';try{if(window.matchMedia('${SYSTEM_LIGHT_QUERY}').matches)t='light'}catch(e){}try{var s=localStorage.getItem('${THEME_KEY}');if(s==='light'||s==='dark')t=s}catch(e){}document.documentElement.dataset.theme=t})()`
