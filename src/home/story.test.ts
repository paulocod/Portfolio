import { describe, expect, it } from 'vitest'
import { DEFAULT_SUN } from '../scene/sun'
import { MAX_ZOOM } from '../scene/view'
import { createStoryStore, STORY_QUERY, storyAt, storyProgress } from './story'

describe('storyAt', () => {
  it('começa no hero: zoom 1×, sol alto na posição de repouso e câmera sem elevação de scroll', () => {
    expect(storyAt(0)).toEqual({ zoom: 1, sun: DEFAULT_SUN, rise: 1, scroll: 0 })
  })

  it('termina na faixa de palavras: zoom de 1,5× e sol posto, no fim do arco e na queda inteira', () => {
    expect(storyAt(1)).toEqual({ zoom: MAX_ZOOM, sun: 1, rise: 0, scroll: 1 })
  })

  it('anda de forma linear com o scroll', () => {
    const half = storyAt(0.5)
    expect(half.zoom).toBeCloseTo(1.25)
    expect(half.sun).toBeCloseTo((DEFAULT_SUN + 1) / 2)
    expect(half.scroll).toBe(0.5)
    expect(half.rise).toBe(0.5)
  })

  it('não passa dos limites', () => {
    expect(storyAt(-3)).toEqual(storyAt(0))
    expect(storyAt(7)).toEqual(storyAt(1))
  })
})

describe('storyProgress', () => {
  it('é 0 antes de a seção começar a subir', () => {
    expect(storyProgress(0, 800)).toBe(0)
    expect(storyProgress(200, 800)).toBe(0)
  })

  it('cresce com o quanto a seção já subiu, em relação ao trecho preso', () => {
    expect(storyProgress(-200, 800)).toBe(0.25)
    expect(storyProgress(-800, 800)).toBe(1)
  })

  it('fica em 1 depois do trecho preso', () => {
    expect(storyProgress(-2400, 800)).toBe(1)
  })

  it('é 0 quando o trecho preso não tem altura', () => {
    expect(storyProgress(-100, 0)).toBe(0)
  })
})

describe('STORY_QUERY', () => {
  it('só vale no desktop e sem reduzir movimento', () => {
    expect(STORY_QUERY).toBe('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')
  })
})

describe('createStoryStore', () => {
  it('guarda o valor e avisa quem assinou só quando muda', () => {
    const store = createStoryStore()
    const seen: number[] = []
    const stop = store.subscribe(() => seen.push(store.get()))
    store.set(0.4)
    store.set(0.4)
    store.set(0.7)
    expect(seen).toEqual([0.4, 0.7])
    stop()
    store.set(1)
    expect(seen).toEqual([0.4, 0.7])
    expect(store.get()).toBe(1)
  })

  it('começa em 0', () => {
    expect(createStoryStore().get()).toBe(0)
  })
})
