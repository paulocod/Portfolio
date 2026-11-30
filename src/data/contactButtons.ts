import { contactLinks } from './contactLinks'

export type ContactButton = {
  icon: 'LinkedinLogo' | 'EnvelopeOpen' | 'MediumLogo' | 'DevToLogo' | 'TerminalWindow'
  link: string
  name: string
}

const contactButtons: ContactButton[] = [
  {
    icon: 'LinkedinLogo',
    link: contactLinks.linkedin,
    name: 'LinkedIn',
  },
  {
    icon: 'EnvelopeOpen',
    link: contactLinks.email,
    name: 'Email',
  },
  {
    icon: 'MediumLogo',
    link: contactLinks.medium,
    name: 'Medium',
  },
  {
    icon: 'DevToLogo',
    link: contactLinks.devto,
    name: 'Dev.to',
  },
  {
    icon: 'TerminalWindow',
    link: contactLinks.tabnews,
    name: 'TabNews',
  },
]

export default contactButtons
