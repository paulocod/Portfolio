import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import CasePage from '@/features/case/CasePage'
import { STACK } from '@/lib/content/stack'
import { pt } from '@/messages'
import { stackHref } from './stackHref'

describe('item da stack que leva a um caso no DOM', () => {
  it('a página do caso de destino lista o item na stack dos fatos', () => {
    const cases = STACK.map((item) => ({ item, href: stackHref('pt', item.id) })).filter(
      ({ href }) => /^\/pt\/projetos\/[a-z0-9-]+$/.test(href),
    )
    expect(cases.length).toBeGreaterThan(0)
    for (const { item, href } of cases) {
      const slug = href.split('/').pop() ?? ''
      const { unmount } = render(
        <NextIntlClientProvider locale="pt" messages={pt}>
          <CasePage slug={slug} />
        </NextIntlClientProvider>,
      )
      const stack = screen
        .getAllByRole('term')
        .find((node) => node.textContent === 'Stack')?.nextElementSibling
      expect(stack?.textContent?.split(' · '), `${item.id} → ${slug}`).toContain(item.name)
      unmount()
    }
  })
})
