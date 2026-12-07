import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { pt } from '@/messages'
import ProjectLinks from './ProjectLinks'

const mount = (project: { repository: string; url: string }) =>
  render(
    <NextIntlClientProvider locale="pt" messages={pt}>
      <ProjectLinks project={project} describedBy="titulo" />
    </NextIntlClientProvider>,
  )

describe('eventos do Umami em ProjectLinks', () => {
  it('repositório e site contam como project-link, cada um com o seu tipo', () => {
    mount({ repository: 'https://github.com/exemplo/repo', url: 'https://exemplo.dev' })
    const repository = screen.getByRole('link', { name: new RegExp(pt.Projects.Links.Repository) })
    const site = screen.getByRole('link', { name: new RegExp(pt.Projects.Links.Site) })
    expect(repository.getAttribute('data-umami-event')).toBe('project-link')
    expect(repository.getAttribute('data-umami-event-tipo')).toBe('repositorio')
    expect(site.getAttribute('data-umami-event')).toBe('project-link')
    expect(site.getAttribute('data-umami-event-tipo')).toBe('site')
  })

  it('o item sem link não é clicável e não leva evento', () => {
    mount({ repository: '', url: 'https://exemplo.dev' })
    const disabled = screen.getByRole('button', { name: new RegExp(pt.Projects.Links.Repository) })
    expect(disabled.hasAttribute('data-umami-event')).toBe(false)
  })
})
