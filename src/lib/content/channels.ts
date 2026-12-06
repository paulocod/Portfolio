import { footerLinks } from '@/components/layout/footer/footerLinks'
import { contactLinks } from './contactLinks'

export type Channel =
  | { key: 'email'; href: string; newTab: false }
  | { key: 'linkedin' | 'github'; label: 'Linkedin' | 'Github'; href: string; newTab: true }

export const channels: readonly Channel[] = [
  { key: 'email', href: footerLinks.email, newTab: false },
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

export const displayFor = (href: string): string => {
  if (href.startsWith('mailto:')) return href.slice('mailto:'.length)
  const url = new URL(href)
  const path = url.pathname.replace(/\/+$/, '')
  return `${url.hostname.replace(/^www\./, '')}${path}`
}

export const splitChannels = (items: readonly Channel[]) => {
  const rows = withData(items)
  return {
    email: rows.find((channel) => channel.key === 'email'),
    links: rows.flatMap((channel) => (channel.key === 'email' ? [] : [channel])),
  }
}
