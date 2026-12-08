import { render as mount, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { getRoles, type Role } from '@/lib/content/roles'
import { en, pt } from '@/messages'
import ExperiencePage, { RoleItem } from './ExperiencePage'

const wrap = (locale: 'en' | 'pt', node: ReactNode) =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      {node}
    </NextIntlClientProvider>,
  )

const render = (locale: 'en' | 'pt') => wrap(locale, <ExperiencePage />)

const roleList = (name = 'Cargos, do mais recente ao mais antigo') =>
  screen.getByRole('list', { name })

const roleItems = (name?: string) =>
  [...roleList(name).children].filter((node): node is HTMLElement => node.tagName === 'LI')

const roleButton = (item: HTMLElement) => within(item).getByRole('button')

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const bodyOf = (item: HTMLElement) => {
  const button = within(item).getByRole('button')
  return document.getElementById(button.getAttribute('aria-controls') ?? '') as HTMLElement
}

describe('cabeçalho', () => {
  it('tem um h1 só, "Experiência", e a etiqueta com o japonês marcado', () => {
    const { container } = render('pt')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Experiência')
    expect(container.textContent).toContain('Experiência · 経歴')
    expect(container.querySelector('span[lang="ja"]')?.textContent).toBe('経歴')
  })

  it('a seção é nomeada pelo h1', () => {
    render('pt')
    expect(screen.getByRole('region', { name: 'Experiência' })).toBeTruthy()
  })

  it('não declara landmarks próprios nem links vazios', () => {
    const { container } = render('pt')
    for (const role of ['main', 'banner', 'contentinfo', 'navigation'] as const)
      expect(screen.queryByRole(role, { hidden: true }), role).toBeNull()
    for (const link of container.querySelectorAll('a')) {
      expect(link.getAttribute('href')).not.toBe('')
      expect(link.getAttribute('href')).not.toBe('#')
    }
  })
})

describe('currículo', () => {
  it('oferece um único currículo, o do idioma da página, para baixar', () => {
    const { container } = render('pt')
    const files = [...container.querySelectorAll('a')].filter((link) =>
      link.getAttribute('href')?.startsWith('/files/'),
    )
    expect(files).toHaveLength(1)
    const link = screen.getByRole('link', { name: /^Currículo/ })
    expect(link).toBe(files[0])
    expect(link.getAttribute('href')).toBe('/files/desenvolvedor.pdf')
    expect(link.textContent).toBe('Currículo ↓')
    expect(link.hasAttribute('download')).toBe(true)
    expect(link.getAttribute('hreflang')).toBe('pt')
  })
})

describe('lista de cargos', () => {
  it('lista todos os cargos do modelo, na ordem dele, numa lista nomeada', () => {
    render('pt')
    const model = getRoles('pt')
    expect(model).toHaveLength(4)
    const items = roleItems()
    expect(items).toHaveLength(model.length)
    expect(roleList().tagName).toBe('OL')
    items.forEach((item, index) => {
      expect(
        within(item).getByRole('heading', {
          level: 2,
          name: new RegExp(escapeRegExp(model[index].company)),
        }),
      ).toBeTruthy()
      expect(item.textContent).toContain(model[index].title)
    })
  })

  it('cada empresa é um h2 com o botão de abrir dentro, ligado ao corpo do cargo', () => {
    render('pt')
    const model = getRoles('pt')
    roleItems().forEach((item, index) => {
      const heading = within(item).getByRole('heading', { level: 2 })
      const button = within(heading).getByRole('button')
      expect(button.textContent).toContain(model[index].company)
      expect(button.getAttribute('aria-controls')).toBe(`experience-role-${model[index].slug}`)
      expect(bodyOf(item)).toBeTruthy()
      expect(item.contains(bodyOf(item))).toBe(true)
    })
  })

  it('só o cargo atual começa aberto', () => {
    render('pt')
    const [current, ...past] = roleItems()
    expect(roleButton(current).getAttribute('aria-expanded')).toBe('true')
    expect(bodyOf(current).hasAttribute('hidden')).toBe(false)
    expect(current.hasAttribute('data-current')).toBe(true)
    for (const item of past) {
      expect(roleButton(item).getAttribute('aria-expanded')).toBe('false')
      expect(bodyOf(item).hasAttribute('hidden')).toBe(true)
      expect(item.hasAttribute('data-current')).toBe(false)
    }
  })

  it('clicar no cargo fechado abre o corpo, e clicar de novo fecha', async () => {
    render('pt')
    const item = roleItems()[1]
    const button = roleButton(item)
    await userEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(bodyOf(item).hasAttribute('hidden')).toBe(false)
    await userEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(bodyOf(item).hasAttribute('hidden')).toBe(true)
  })
})

describe('corpo do cargo', () => {
  it('com imagem, mostra a figura com o texto alternativo do idioma', () => {
    const role: Role = {
      ...getRoles('pt')[1],
      image: { src: '/imgs/cargo.png', width: 1600, height: 1000, alt: 'Painel do serviço' },
    }
    wrap(
      'pt',
      <ol>
        <RoleItem role={role} />
      </ol>,
    )
    const image = screen.getByRole('img', { name: 'Painel do serviço', hidden: true })
    expect(image.closest('figure')).toBeTruthy()
    const body = document.getElementById(`experience-role-${role.slug}`) as HTMLElement
    expect(body.contains(image)).toBe(true)
    expect(body.hasAttribute('data-with-image')).toBe(true)
  })
})

describe('inglês', () => {
  it('traduz título, lista, período e troca o arquivo e o rótulo do currículo', () => {
    const { container } = render('en')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Experience')
    expect(container.textContent).toContain('Experience · 経歴')
    const link = screen.getByRole('link', { name: /^Resume/ })
    expect(link.getAttribute('href')).toBe('/files/software-engineer.pdf')
    expect(link.textContent).toBe('Resume ↓')
    expect(link.getAttribute('hreflang')).toBe('en')
    const roles = getRoles('en')
    const [current] = roleItems('Roles, from most recent to oldest')
    expect(current.querySelector('p')?.textContent).toBe(`${roles[0].start}to date`)
    expect(current.textContent).toContain(roles[0].company)
    expect(container.textContent).toContain('Responsibilities')
    expect(container.textContent).toContain(roles[1].title)
  })
})

describe('evento do Umami no currículo', () => {
  it.each(['pt', 'en'] as const)('o botão de baixar em %s conta como resume-download', (locale) => {
    render(locale)
    const link = screen.getByRole('link', {
      name: new RegExp((locale === 'pt' ? pt : en).Experience.Resume),
    })
    expect(link.getAttribute('data-umami-event')).toBe('resume-download')
    expect(link.getAttribute('data-umami-event-idioma')).toBe(locale)
  })
})
