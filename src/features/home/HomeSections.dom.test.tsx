import { isInaccessible, render as mount, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it, vi } from 'vitest'
import Home from '@/app/[locale]/page'
import { en, pt } from '@/messages'

const setRequestLocale = vi.hoisted(() => vi.fn())

vi.mock('next-intl/server', () => ({ setRequestLocale }))

vi.mock('@/lib/scene/IsoCanvas', () => ({
  default: () => <canvas data-testid="cena-3d" />,
}))

const render = async (locale: 'en' | 'pt' = 'pt') => {
  const page = await Home({ params: Promise.resolve({ locale }) })
  return mount(
    <NextIntlClientProvider locale={locale} messages={locale === 'pt' ? pt : en}>
      {page}
    </NextIntlClientProvider>,
  )
}

const JP = ['表紙', '経歴', '作品', '記事', '連絡']

const regions = () => screen.getAllByRole('region')

const follows = (before: Element, after: Element) =>
  Boolean(before.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING)

describe('composição da Home', () => {
  it.each(['pt', 'en'] as const)('fixa o idioma %s recebido nos params', async (locale) => {
    setRequestLocale.mockClear()
    await Home({ params: Promise.resolve({ locale }) })
    expect(setRequestLocale).toHaveBeenCalledExactlyOnceWith(locale)
  })

  it('hero, faixa de palavras, trajetória, projetos, posts e "Vamos conversar?", nessa ordem', async () => {
    const { container } = await render()
    expect(regions().map((region) => region.getAttribute('aria-labelledby'))).toHaveLength(5)
    const [hero, trajectory, featured, posts, contact] = regions()
    expect(within(hero).getByRole('heading', { level: 1 }).textContent).toBe('Paulo Campos')
    expect(within(trajectory).getByRole('heading', { level: 2 }).textContent).toBe(
      pt.Home.Trajectory.Title,
    )
    expect(within(featured).getByRole('heading', { level: 2 }).textContent).toBe(
      pt.Home.Featured.Title,
    )
    expect(within(posts).getByRole('heading', { level: 2 }).textContent).toBe(pt.Home.Posts.Title)
    expect(within(contact).getByRole('heading', { level: 2 }).textContent).toBe('Vamos conversar?')
    const marquee = hero.nextElementSibling as HTMLElement
    expect(isInaccessible(marquee)).toBe(true)
    for (const word of pt.Home.MarqueeWords) {
      expect(marquee.textContent).toContain(word.text)
    }
    expect(marquee.nextElementSibling).toBe(trajectory)
    expect(container.querySelector('script[type="application/ld+json"]')).toBeTruthy()
  })

  it('um h1 no hero e um h2 por seção, sem "O que eu faço"', async () => {
    await render()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(4)
    for (const region of regions())
      expect(region.getAttribute('aria-labelledby')).toBe(
        within(region).getAllByRole('heading')[0].id,
      )
    expect(pt.Home).not.toHaveProperty('Specialties')
  })

  it('o hero chega com o texto e o plano estático da cena', async () => {
    await render()
    expect(screen.getByRole('img', { name: pt.Home.HeroSceneLabel })).toBeTruthy()
    expect(screen.queryByTestId('cena-3d')).toBeNull()
  })
})

describe('etiquetas das seções da Home', () => {
  it.each(['pt', 'en'] as const)(
    'em %s nenhuma traz número e todas levam a mesma etiqueta japonesa marcada',
    async (locale) => {
      await render(locale)
      const marks = [...document.querySelectorAll('span[lang="ja"]')]
      expect(marks.map((mark) => mark.textContent)).toEqual(JP)
      for (const mark of marks) {
        const eyebrow = mark.closest('p') as HTMLElement
        expect(eyebrow.textContent).not.toMatch(/\d/)
        expect(eyebrow.textContent).toMatch(/^[^·]+ · [^\s·]+$/)
        expect(eyebrow.textContent?.endsWith(mark.textContent ?? '')).toBe(true)
      }
    },
  )
})

describe('Vamos conversar? na Home', () => {
  const contact = () => screen.getByRole('region', { name: 'Vamos conversar?' })

  it('é uma seção nomeada pelo h2, com a etiqueta sem número e o japonês marcado', async () => {
    await render()
    const jp = within(contact()).getByText('連絡')
    expect(jp.getAttribute('lang')).toBe('ja')
    expect(jp.parentElement?.textContent).toBe('Contato · 連絡')
  })

  it('mostra o e-mail como link mailto, alvo do botão de copiar', async () => {
    await render()
    const mail = within(contact())
      .getAllByRole('link')
      .find((link) => link.getAttribute('href')?.startsWith('mailto:')) as HTMLElement
    expect(mail).toBeTruthy()
    expect(mail.textContent).toContain('@')
    expect(mail.getAttribute('href')).toBe(`mailto:${mail.textContent}`)
    expect(mail.firstElementChild?.id).toBe('home-contact-email')
  })

  it('o botão de copiar é o CopyEmail da página de Contato', async () => {
    await render()
    const buttons = within(contact()).getAllByRole('button', { hidden: true })
    expect(buttons.map((button) => button.textContent)).toContain(pt.Contact.Copy)
  })
})

describe('Home inteira', () => {
  it('todo id é único e todo aria-labelledby aponta para um id existente', async () => {
    for (const locale of ['pt', 'en'] as const) {
      const { container, unmount } = await render(locale)
      const ids = [...container.querySelectorAll('[id]')].map((node) => node.id)
      expect(new Set(ids).size).toBe(ids.length)
      for (const node of container.querySelectorAll('[aria-labelledby]'))
        expect(ids).toContain(node.getAttribute('aria-labelledby'))
      unmount()
    }
  })

  it('não declara landmarks próprios, que vêm do layout', async () => {
    await render()
    for (const role of ['main', 'contentinfo', 'navigation'] as const)
      expect(screen.queryByRole(role, { hidden: true }), role).toBeNull()
    expect(follows(regions()[0], regions()[4])).toBe(true)
  })
})
