import { contactLinks } from '../data/contactLinks'
import { footerLinks } from '../layout/footerLinks'

export type Channel = {
  key: 'email' | 'linkedin' | 'github'
  label: 'Email' | 'Linkedin' | 'Github'
  href: string
  newTab: boolean
}

export const channels: readonly Channel[] = [
  { key: 'email', label: 'Email', href: footerLinks.email, newTab: false },
  { key: 'linkedin', label: 'Linkedin', href: footerLinks.linkedin, newTab: true },
  { key: 'github', label: 'Github', href: footerLinks.github, newTab: true },
]

export const otherNetworks = [
  { name: 'Medium', href: contactLinks.medium },
  { name: 'DEV', href: contactLinks.devto },
  { name: 'TabNews', href: contactLinks.tabnews },
] as const

export const withData = <T extends { href: string }>(items: readonly T[]): T[] =>
  items.filter((item) => item.href.trim() !== '')

const isDomain = (hostname: string, domain: string) =>
  hostname === domain || hostname.endsWith(`.${domain}`)

export const displayFor = (href: string): string => {
  if (href.startsWith('mailto:')) return href.slice('mailto:'.length)
  const url = new URL(href)
  const path = url.pathname.replace(/\/+$/, '')
  if (isDomain(url.hostname, 'linkedin.com')) return path
  return `${url.hostname.replace(/^www\./, '')}${path}`
}
