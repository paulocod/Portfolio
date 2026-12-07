import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { pt } from '@/messages'
import PostShare from './PostShare'

const mount = () =>
  render(
    <NextIntlClientProvider locale="pt" messages={pt}>
      <PostShare slug="exemplo" />
    </NextIntlClientProvider>,
  )

describe('eventos do Umami em PostShare', () => {
  it('copiar o link conta como post-copy-link', () => {
    mount()
    const button = screen.getByRole('button', { name: pt.Journal.Post.CopyLink })
    expect(button.getAttribute('data-umami-event')).toBe('post-copy-link')
  })

  it('compartilhar no LinkedIn conta como post-share da rede linkedin', () => {
    mount()
    const link = screen.getByRole('link', { name: pt.Journal.Post.LinkedInLabel })
    expect(link.getAttribute('data-umami-event')).toBe('post-share')
    expect(link.getAttribute('data-umami-event-rede')).toBe('linkedin')
  })

  it('o RSS do post conta como rss-subscribe, vindo do post', () => {
    mount()
    const link = screen.getByRole('link', { name: pt.Journal.RssLabel })
    expect(link.getAttribute('data-umami-event')).toBe('rss-subscribe')
    expect(link.getAttribute('data-umami-event-onde')).toBe('post')
  })
})
