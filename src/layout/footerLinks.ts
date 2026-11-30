import contactButtons from '../data/contactButtons'

const linkOf = (name: string): string => {
  const found = contactButtons.find((button) => button.name === name)
  if (!found) throw new Error(`link de contato ausente: ${name}`)
  return found.link
}

export const footerLinks = {
  email: linkOf('Email'),
  linkedin: linkOf('LinkedIn'),
  github: 'https://github.com/paulocod',
}
