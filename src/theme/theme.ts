export type Theme = 'dark' | 'light'

export const THEME_KEY = 'pc-theme'

export const resolveTheme = (stored: string | null): Theme =>
  stored === 'light' || stored === 'dark' ? stored : 'dark'

export const nextTheme = (theme: Theme): Theme => (theme === 'dark' ? 'light' : 'dark')

export const themeBootScript = `(function(){var t='dark';try{var s=localStorage.getItem('${THEME_KEY}');if(s==='light'||s==='dark')t=s}catch(e){}document.documentElement.dataset.theme=t})()`
