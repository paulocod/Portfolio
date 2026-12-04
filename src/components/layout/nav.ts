import { localeFromPathname } from '../../lib/i18n/switchLocale'

export type NavKey = 'home' | 'about' | 'projects' | 'experience' | 'journal' | 'contact'

export type NavItem = {
  key: NavKey
  href: string
  number: string
}

export const homeItem: NavItem = { key: 'home', href: '/', number: '01' }

export const navItems: NavItem[] = [
  { key: 'about', href: '/sobre', number: '02' },
  { key: 'projects', href: '/projetos', number: '03' },
  { key: 'experience', href: '/experiencia', number: '04' },
  { key: 'journal', href: '/journal', number: '05' },
  { key: 'contact', href: '/contato', number: '06' },
]

export const ctaItem: NavItem = navItems[navItems.length - 1]

export const mainItems: NavItem[] = navItems.slice(0, -1)

export const pathWithoutLocale = (pathname: string): string => {
  const locale = localeFromPathname(pathname)
  if (!locale) return pathname
  return pathname.slice(locale.length + 1).replace(/^\/*$/, '/')
}

export const isActive = (pathname: string, href: string): boolean => {
  const rest = pathWithoutLocale(pathname)
  return rest === href || rest.startsWith(`${href}/`)
}

export const localizedHref = (locale: string, href: string): string =>
  href === '/' ? `/${locale}` : `/${locale}${href}`
