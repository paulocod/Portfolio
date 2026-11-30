import { describe, expect, it, vi } from 'vitest'
import SceneBoundary from './SceneBoundary'

describe('SceneBoundary', () => {
  it('um erro de renderização marca a cena como falha', () => {
    expect(SceneBoundary.getDerivedStateFromError()).toEqual({ failed: true })
  })

  it('sem falha renderiza o filho, e com falha não renderiza nada', () => {
    const child = 'canvas'
    const boundary = new SceneBoundary({ onError: () => {}, children: child })
    boundary.state = { failed: false }
    expect(boundary.render()).toBe(child)
    boundary.state = { failed: true }
    expect(boundary.render()).toBeNull()
  })

  it('avisa quem o usa, uma vez por erro, para o SVG ficar sozinho na tela', () => {
    const onError = vi.fn()
    const boundary = new SceneBoundary({ onError, children: null })
    const error = new Error('contexto WebGL perdido')
    boundary.componentDidCatch(error)
    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError).toHaveBeenCalledWith(error)
  })
})
