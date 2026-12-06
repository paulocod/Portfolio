import { render } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { en, pt } from '@/messages'
import BreadcrumbJsonLd from './BreadcrumbJsonLd'

const scripts = (container: HTMLElement) =>
  [...container.querySelectorAll('script[type="application/ld+json"]')].map((node) =>
    JSON.parse(node.textContent ?? ''),
  )

describe('BreadcrumbJsonLd', () => {
  it('escreve um BreadcrumbList no idioma da página', () => {
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={en}>
        <BreadcrumbJsonLd page="about" />
      </NextIntlClientProvider>,
    )
    const [data] = scripts(container)
    expect(data['@type']).toBe('BreadcrumbList')
    expect(data.itemListElement.map((item: { name: string }) => item.name)).toEqual([
      en.Layout.Nav.home,
      en.Layout.Nav.about,
    ])
  })

  it('com o post, o último item é o título', () => {
    const { container } = render(
      <NextIntlClientProvider locale="pt" messages={pt}>
        <BreadcrumbJsonLd page="journal" post={{ slug: 'um', title: 'Um post' }} />
      </NextIntlClientProvider>,
    )
    const [data] = scripts(container)
    expect(data.itemListElement.at(-1)).toMatchObject({ position: 3, name: 'Um post' })
  })
})
