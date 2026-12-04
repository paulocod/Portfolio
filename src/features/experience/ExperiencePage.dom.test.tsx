import { isInaccessible, render as mount, screen, within } from '@testing-library/react'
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

  it('o pontilhado, a linha do tempo, o ponto e o sinal de abrir são decorativos', () => {
    const { container } = render('pt')
    for (const selector of [
      '.experience-hero__dots',
      '.experience-hero__mark',
      '.experience-timeline__rail',
      '.experience-timeline__fill',
    ]) {
      const node = container.querySelector(selector) as HTMLElement
      expect(isInaccessible(node), selector).toBe(true)
    }
    for (const item of roleItems()) {
      expect(isInaccessible(item.querySelector('.experience-role__dot') as HTMLElement)).toBe(true)
      expect(isInaccessible(item.querySelector('.experience-role__toggle') as HTMLElement)).toBe(
        true,
      )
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
    expect(link.className).toContain('ui-button ui-button--primary')
  })

  it('a seta fica fora do nome acessível', () => {
    render('pt')
    expect(screen.getByRole('link', { name: 'Currículo' })).toBeTruthy()
  })

  it('usa o mesmo botão magnético do "Ver projetos" da Home', () => {
    render('pt')
    const link = screen.getByRole('link', { name: /^Currículo/ })
    expect(link.parentElement?.className).toBe('magnetic__inner')
    expect(link.closest('.magnetic')).toBeTruthy()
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
    expect(current.className).toContain('experience-role--current')
    for (const item of past) {
      expect(roleButton(item).getAttribute('aria-expanded')).toBe('false')
      expect(bodyOf(item).hasAttribute('hidden')).toBe(true)
      expect(item.className).not.toContain('experience-role--current')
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

  it('o ano vem antes do cargo e o atual diz "até hoje"', () => {
    render('pt')
    const [current, past] = roleItems()
    const when = current.querySelector('p') as HTMLElement
    expect(when.compareDocumentPosition(roleButton(current))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(when.textContent).toBe('[AAAA]até hoje')
    expect(past.querySelector('p')?.textContent).toBe('[AAAA][AAAA] — [AAAA]')
  })

  it('o ano grande do cargo passado não se repete para o leitor de tela, o do atual sim', () => {
    render('pt')
    const [current, ...past] = roleItems()
    const year = (item: HTMLElement) => within(item).getAllByText('[AAAA]', { ignore: false })[0]
    expect(isInaccessible(year(current))).toBe(false)
    for (const item of past) {
      expect(isInaccessible(year(item))).toBe(true)
      expect(item.querySelector('.experience-role__period')?.textContent).toBe('[AAAA] — [AAAA]')
      expect(item.querySelector('.experience-role__period-start')?.textContent).toBe('[AAAA] — ')
    }
  })

  it('o período vem da mensagem Period nos dois idiomas', () => {
    for (const messages of [pt, en]) {
      expect(messages.Experience.Period).toContain('{start}')
      expect(messages.Experience.Period).toContain('{end}')
    }
  })
})

describe('corpo do cargo', () => {
  it('traz responsabilidades, contribuições e stack em tags, sem métricas', () => {
    const { container } = render('pt')
    const body = bodyOf(roleItems()[0])
    const labels = within(body).getAllByRole('heading', { level: 3 })
    expect(labels.map((node) => node.textContent)).toEqual(['Responsabilidades', 'Contribuições'])
    const responsibilities = labels[0].nextElementSibling as HTMLElement
    expect(
      within(responsibilities)
        .getAllByRole('listitem')
        .map((node) => node.textContent),
    ).toEqual([
      '[Responsabilidade de exemplo, em uma linha.]',
      '[Responsabilidade de exemplo, em uma linha.]',
    ])
    expect(labels[1].parentElement?.textContent).toBe(
      'Contribuições[Parágrafo de exemplo sobre o que você mudou no time e no produto.]',
    )
    expect(container.textContent).not.toContain('Resultados')
    expect(container.innerHTML).not.toContain('metric')
  })

  it('a stack mistura itens conhecidos e soltos, todos como tag, sem link nem nível', () => {
    const { container } = render('pt')
    const tags = (item: HTMLElement) =>
      [...bodyOf(item).querySelectorAll('li > .ui-tag')].map((node) => node.textContent)
    const [first, second] = roleItems()
    expect(tags(first)).toEqual(['Kotlin', 'Kafka', 'AWS'])
    expect(tags(second)).toEqual(['Node.js', 'PostgreSQL', 'Redis', 'Docker'])
    expect(bodyOf(first).querySelector('a')).toBeNull()
    for (const level of ['daily', 'production', 'learning'])
      expect(container.innerHTML).not.toContain(level)
  })

  it('sem imagem no cargo, não desenha figura', () => {
    const { container } = render('pt')
    expect(container.querySelector('figure')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
    for (const item of roleItems()) expect(bodyOf(item).className).toBe('experience-role__body')
  })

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
    expect(body.className).toBe('experience-role__body experience-role__body--with-image')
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
    const [current] = roleItems('Roles, from most recent to oldest')
    expect(current.querySelector('p')?.textContent).toBe('[AAAA]to date')
    expect(current.textContent).toContain('[Current company]')
    expect(container.textContent).toContain('Responsibilities')
    expect(container.textContent).toContain('Senior engineer')
  })
})

describe('mensagens', () => {
  it('não sobram chaves da página antiga', () => {
    for (const messages of [pt, en])
      for (const key of ['ResumePt', 'ResumeEn', 'Results', 'Jobs', 'ResumeLabel'])
        expect(Object.keys(messages.Experience)).not.toContain(key)
  })

  it('pt e en têm as mesmas chaves', () => {
    const shape = (value: unknown): unknown =>
      Array.isArray(value)
        ? value.map(shape)
        : value && typeof value === 'object'
          ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]))
          : typeof value
    expect(shape(pt.Experience)).toEqual(shape(en.Experience))
  })
})
