import { isInaccessible, render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { en, pt } from '@/messages'
import NotFoundPage from './NotFoundPage'

const render = (locale: 'en' | 'pt', glitchClassName?: string) =>
  mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      <NotFoundPage glitchClassName={glitchClassName} />
    </NextIntlClientProvider>,
  )

const section = () => screen.getByRole('region', { name: pt.NotFound.Heading })

describe('página 404 em português', () => {
  it('tem um h1 só, com a mensagem, e a seção é nomeada por ele', () => {
    render('pt', 'fonte-teste')
    const headings = screen.getAllByRole('heading')
    expect(headings).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Essa página saiu do mapa.')
    expect(section().getAttribute('aria-labelledby')).toBe(
      screen.getByRole('heading', { level: 1 }).id,
    )
  })

  it('a seção leva a classe da fonte experimental junto da própria', () => {
    render('pt', 'fonte-teste')
    expect(section().classList.contains('fonte-teste')).toBe(true)
    expect(section().classList.contains('notfound')).toBe(true)
  })

  it('sem a classe da fonte, a seção fica só com a própria', () => {
    render('pt')
    expect(section().className).toBe('notfound')
  })

  it('o 404 gigante é decorativo, texto plano, porque a etiqueta já diz o erro', () => {
    render('pt')
    const numeral = within(section()).getByText('404')
    expect(numeral.tagName).toBe('P')
    expect(isInaccessible(numeral)).toBe(true)
    expect(numeral.children).toHaveLength(0)
  })

  it('a etiqueta diz o erro e repete no outro idioma marcando o lang', () => {
    const { container } = render('pt')
    expect(container.textContent).toContain('Erro 404 · página não encontrada / page not found')
    const alt = within(section()).getByText('page not found')
    expect(alt.getAttribute('lang')).toBe('en')
    const wrapper = alt.parentElement as HTMLElement
    expect(wrapper.textContent).toBe(' / page not found')
    expect(wrapper.parentElement?.tagName).toBe('P')
  })

  it('traz o apoio, o botão principal para os projetos e, depois, o link para a Home', () => {
    const { container } = render('pt')
    expect(container.textContent).toContain(
      'O endereço não existe ou mudou de lugar. Volte para o começo ou veja os projetos.',
    )
    const links = within(section()).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/pt/projetos', '/pt'])
    expect(links[0].className).toBe('ui-button ui-button--primary')
    expect(screen.getByRole('link', { name: /^Ver projetos/ })).toBe(links[0])
    expect(screen.getByRole('link', { name: 'Ver projetos' })).toBe(links[0])
    expect(screen.getByRole('link', { name: 'ou voltar à Home' })).toBe(links[1])
    expect(links[1].textContent).toBe('ou voltar à Home')
  })

  it('o link da Home tem alvo de 44 px e o texto num span próprio, que leva o sublinhado', () => {
    render('pt')
    const home = screen.getByRole('link', { name: 'ou voltar à Home' })
    const style = getComputedStyle(home)
    expect(style.minHeight).toBe('44px')
    expect(style.textDecoration).toBe('none')
    const text = home.firstElementChild as HTMLElement
    expect(text.tagName).toBe('SPAN')
    expect(text.textContent).toBe('ou voltar à Home')
    expect(text.className).not.toBe(home.className)
  })

  it('o círculo e o wireframe ficam juntos na órbita decorativa, fora do leitor de tela', () => {
    const { container } = render('pt')
    const sun = container.querySelector('circle')?.closest('svg') as SVGSVGElement
    const wire = container.querySelector('svg.wireframe') as SVGSVGElement
    expect(sun).toBeTruthy()
    expect(wire).toBeTruthy()
    expect(sun.getAttribute('focusable')).toBe('false')
    const orbit = sun.parentElement as HTMLElement
    expect(orbit.contains(wire)).toBe(true)
    expect(orbit.getAttribute('aria-hidden')).toBe('true')
    expect(isInaccessible(sun)).toBe(true)
    expect(isInaccessible(wire)).toBe(true)
    expect(getComputedStyle(orbit).pointerEvents).toBe('none')
  })

  it('o fundo pontilhado e a órbita são as duas camadas decorativas da seção', () => {
    render('pt')
    const decorative = [...section().children].filter(
      (child) => child.tagName === 'DIV' && child.getAttribute('aria-hidden') === 'true',
    )
    expect(decorative).toHaveLength(2)
    expect(decorative.every((node) => isInaccessible(node))).toBe(true)
    expect(decorative[0].children).toHaveLength(0)
    expect(getComputedStyle(decorative[0]).position).toBe('absolute')
  })

  it('não declara landmarks próprios nem alerta', () => {
    render('pt')
    for (const role of ['main', 'banner', 'contentinfo', 'navigation', 'alert'] as const) {
      expect(screen.queryByRole(role, { hidden: true }), role).toBeNull()
    }
  })
})

describe('página 404 em inglês', () => {
  it('traduz a mensagem, a etiqueta e as ações, com rotas em /en', () => {
    const { container } = render('en')
    const page = screen.getByRole('region', { name: 'That page fell off the map.' })
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'That page fell off the map.',
    )
    expect(container.textContent).toContain('Error 404 · page not found / página não encontrada')
    expect(within(page).getByText('página não encontrada').getAttribute('lang')).toBe('pt')
    const links = within(page).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/en/projetos', '/en'])
    expect(screen.getByRole('link', { name: 'See projects' })).toBe(links[0])
    expect(screen.getByRole('link', { name: 'or back to Home' })).toBe(links[1])
  })
})

describe('título e metadados da 404', () => {
  it.each([
    ['pt', 'Página não encontrada · Paulo Campos'],
    ['en', 'Page not found · Paulo Campos'],
  ] as const)(
    'em %s, o título diz que a página não foi encontrada, uma vez só',
    (locale, title) => {
      render(locale)
      expect(document.title).toBe(title)
      expect(document.querySelectorAll('title')).toHaveLength(1)
    },
  )

  it.each(['pt', 'en'] as const)('em %s, traz a descrição do idioma e não é indexada', (locale) => {
    render(locale)
    const description = (locale === 'pt' ? pt : en).Seo.Descriptions.notFound
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      description,
    )
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex')
  })
})

describe('mensagens', () => {
  it('pt e en têm as mesmas chaves', () => {
    expect(Object.keys(pt.NotFound).sort()).toEqual(Object.keys(en.NotFound).sort())
  })

  it('o separador da etiqueta vem das mensagens, nos dois idiomas', () => {
    expect(pt.NotFound.EyebrowSeparator).toBe(' / ')
    expect(en.NotFound.EyebrowSeparator).toBe(' / ')
    mount(
      <NextIntlClientProvider
        locale="pt"
        messages={{ ...pt, NotFound: { ...pt.NotFound, EyebrowSeparator: ' | ' } }}
      >
        <NotFoundPage />
      </NextIntlClientProvider>,
    )
    expect(screen.getByText('page not found').parentElement?.textContent).toBe(' | page not found')
  })

  it('as chaves antigas do 404 saíram', () => {
    for (const messages of [pt, en]) {
      const keys = Object.keys(messages.NotFound)
      expect(keys).not.toContain('Title')
      expect(keys).not.toContain('Button')
    }
  })
})
