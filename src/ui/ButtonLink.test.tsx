import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import ButtonLink from './ButtonLink'

describe('ButtonLink renderizado no servidor', () => {
  it('ativo é um link com href e a classe do botão', () => {
    const html = renderToString(<ButtonLink href="/pt/projetos">Ver projetos</ButtonLink>)
    expect(html).toMatch(/^<a[^>]*href="\/pt\/projetos"/)
    expect(html).toContain('class="ui-button ui-button--primary"')
    expect(html).toContain('>Ver projetos</a>')
  })

  it('aceita a variante secundária e classe extra de layout', () => {
    const html = renderToString(
      <ButtonLink href="/pt" variant="secondary" className="cta">
        a
      </ButtonLink>,
    )
    expect(html).toContain('class="ui-button ui-button--secondary cta"')
  })

  it('desabilitado não tem href nem âncora, então clique e Enter não navegam', () => {
    const html = renderToString(
      <ButtonLink href="/pt/projetos" variant="secondary" className="cta" disabled>
        Ver projetos
      </ButtonLink>,
    )
    expect(html).not.toContain('href')
    expect(html).not.toContain('<a')
    expect(html).toMatch(/^<button[^>]*type="button"/)
    expect(html).toContain('disabled=""')
    expect(html).toContain('class="ui-button ui-button--secondary cta"')
    expect(html).toContain('>Ver projetos</button>')
  })
  it('ativo repassa ao <a> as props do Link, como aria-label, target e rel', () => {
    const html = renderToString(
      <ButtonLink href="https://github.com" aria-label="GitHub" target="_blank" rel="noopener">
        a
      </ButtonLink>,
    )
    expect(html).toMatch(/^<a[^>]*aria-label="GitHub"/)
    expect(html).toMatch(/^<a[^>]*target="_blank"/)
    expect(html).toMatch(/^<a[^>]*rel="noopener"/)
  })

  it('desabilitado mantém o nome acessível e descarta o que só vale para link', () => {
    const html = renderToString(
      <ButtonLink
        href="https://github.com"
        aria-label="GitHub"
        target="_blank"
        rel="noopener"
        disabled
      >
        a
      </ButtonLink>,
    )
    expect(html).toMatch(/^<button[^>]*aria-label="GitHub"/)
    expect(html).not.toContain('target')
    expect(html).not.toContain('rel=')
  })
})
