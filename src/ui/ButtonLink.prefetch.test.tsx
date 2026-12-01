import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import ButtonLink from './ButtonLink'

vi.mock('next/link', () => ({
  default: ({ prefetch, href, children, ...rest }: Record<string, unknown>) => (
    <a href={href as string} data-prefetch={String(prefetch)} {...rest}>
      {children as never}
    </a>
  ),
}))

describe('prefetch do ButtonLink', () => {
  it('desligado por padrão, como nos outros links do site', () => {
    expect(renderToString(<ButtonLink href="/pt/projetos">a</ButtonLink>)).toContain(
      'data-prefetch="false"',
    )
  })

  it('quem decidir diferente passa a prop', () => {
    expect(
      renderToString(
        <ButtonLink href="/pt/projetos" prefetch>
          a
        </ButtonLink>,
      ),
    ).toContain('data-prefetch="true"')
  })
})
