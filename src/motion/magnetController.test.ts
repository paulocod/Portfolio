import { describe, expect, it } from 'vitest'
import { createMagnet } from './magnetController'

const setup = () => {
  const inner = { style: { transform: '' }, dataset: {} as Record<string, string | undefined> }
  const target = { getBoundingClientRect: () => ({ left: 100, top: 100, width: 200, height: 48 }) }
  const magnet = createMagnet({ target, inner })
  const move = (x: number, y: number, pointerType = 'mouse') =>
    magnet.onPointerMove({ clientX: x, clientY: y, pointerType })
  return { inner, magnet, move }
}

const CENTER = { x: 200, y: 124 }

describe('createMagnet', () => {
  it('dentro do raio o miolo se desloca em direção ao ponteiro, na fase de seguir', () => {
    const { inner, move } = setup()
    move(CENTER.x + 40, CENTER.y)
    expect(inner.dataset.phase).toBe('follow')
    expect(inner.style.transform).toBe('translate3d(12px, 0px, 0)')
  })

  it('o deslocamento nunca passa de 12 px', () => {
    const { inner, move } = setup()
    move(CENTER.x + 120, CENTER.y + 20)
    const [x, y] =
      /translate3d\(([-\d.]+)px, ([-\d.]+)px/.exec(inner.style.transform)?.slice(1).map(Number) ??
      []
    expect(Math.hypot(x, y)).toBeLessThanOrEqual(12.01)
  })

  it('fora do raio e parado, não toca no elemento', () => {
    const { inner, move } = setup()
    move(CENTER.x + 500, CENTER.y)
    expect(inner.dataset.phase).toBeUndefined()
    expect(inner.style.transform).toBe('')
  })

  it('ao sair do raio solta o botão: fase de retorno e posição de volta ao zero', () => {
    const { inner, move } = setup()
    move(CENTER.x + 40, CENTER.y)
    move(CENTER.x + 500, CENTER.y)
    expect(inner.dataset.phase).toBe('release')
    expect(inner.style.transform).toBe('')
  })

  it('depois de soltar, mover fora do raio de novo não reinicia o retorno', () => {
    const { inner, move } = setup()
    move(CENTER.x + 40, CENTER.y)
    move(CENTER.x + 500, CENTER.y)
    inner.dataset.phase = 'marcado'
    move(CENTER.x + 520, CENTER.y)
    expect(inner.dataset.phase).toBe('marcado')
  })

  it.each(['mouse', 'pen'])('aceita o ponteiro %s', (pointerType) => {
    const { inner, move } = setup()
    move(CENTER.x + 40, CENTER.y, pointerType)
    expect(inner.dataset.phase).toBe('follow')
  })

  it.each(['touch', ''])('ignora o ponteiro "%s"', (pointerType) => {
    const { inner, move } = setup()
    move(CENTER.x + 40, CENTER.y, pointerType)
    expect(inner.dataset.phase).toBeUndefined()
    expect(inner.style.transform).toBe('')
  })

  it('release solta o botão, como quando o ponteiro sai da janela', () => {
    const { inner, magnet, move } = setup()
    move(CENTER.x + 40, CENTER.y)
    magnet.release()
    expect(inner.dataset.phase).toBe('release')
    expect(inner.style.transform).toBe('')
  })

  it('release sem estar puxado não faz nada', () => {
    const { inner, magnet } = setup()
    magnet.release()
    expect(inner.dataset.phase).toBeUndefined()
  })

  it('reset devolve o elemento ao estado original, sem fase nem deslocamento', () => {
    const { inner, magnet, move } = setup()
    move(CENTER.x + 40, CENTER.y)
    magnet.reset()
    expect(inner.dataset.phase).toBeUndefined()
    expect(inner.style.transform).toBe('')
  })

  it('depois do reset, mover fora do raio não solta um elemento que já foi limpo', () => {
    const { inner, magnet, move } = setup()
    move(CENTER.x + 40, CENTER.y)
    magnet.reset()
    move(CENTER.x + 500, CENTER.y)
    expect(inner.dataset.phase).toBeUndefined()
    expect(inner.style.transform).toBe('')
  })

  it('depois do reset volta a seguir normalmente', () => {
    const { inner, magnet, move } = setup()
    move(CENTER.x + 40, CENTER.y)
    magnet.reset()
    move(CENTER.x - 40, CENTER.y)
    expect(inner.dataset.phase).toBe('follow')
    expect(inner.style.transform).toBe('translate3d(-12px, 0px, 0)')
  })
})
