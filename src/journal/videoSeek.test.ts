import { describe, expect, it } from 'vitest'
import { embedUrl, toSeconds, watchUrl } from './videoSeek'

describe('endereços do vídeo', () => {
  it('o player embutido é do youtube-nocookie, toca sozinho e começa no instante pedido', () => {
    const url = new URL(embedUrl('aqz-KE-bpKQ', 220))
    expect(url.origin).toBe('https://www.youtube-nocookie.com')
    expect(url.pathname).toBe('/embed/aqz-KE-bpKQ')
    expect(url.searchParams.get('autoplay')).toBe('1')
    expect(url.searchParams.get('start')).toBe('220')
  })

  it('o link sem JavaScript abre o YouTube, com o instante quando há', () => {
    expect(watchUrl('aqz-KE-bpKQ')).toBe('https://www.youtube.com/watch?v=aqz-KE-bpKQ')
    expect(watchUrl('aqz-KE-bpKQ', 90)).toBe('https://www.youtube.com/watch?v=aqz-KE-bpKQ&t=90')
  })

  it('converte o tempo do capítulo em segundos', () => {
    expect(toSeconds('00:00')).toBe(0)
    expect(toSeconds('03:40')).toBe(220)
    expect(toSeconds('1:02:03')).toBe(3723)
  })
})
