import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(path, 'utf8')

describe('ligação do scroll com a cena', () => {
  const story = read('src/home/HeroStory.tsx')

  it('só escuta o scroll quando o trecho está preso, e limpa tudo ao sair', () => {
    expect(story).toContain('const wide = useMedia(STORY_QUERY)')
    expect(story).toContain('const reduced = useReducedMotion()')
    expect(story).toContain('const pinned = wide && !reduced')
    expect(story).toMatch(/if \(!pinned \|\| !wrapper \|\| !track\) return/)
    expect(story).toMatch(/addEventListener\('scroll',\s*schedule,\s*\{\s*passive:\s*true\s*\}\)/)
    expect(story).toContain("removeEventListener('scroll', schedule)")
    expect(story).toContain("removeEventListener('resize', schedule)")
    expect(story).toContain("wrapper.style.removeProperty('--story')")
    expect(story).toContain('storyStore.set(0)')
  })

  it('agrupa as leituras por quadro e grava a variável do título e o progresso da cena', () => {
    expect(story).toContain('requestAnimationFrame(update)')
    expect(story).toContain('cancelAnimationFrame(frame)')
    expect(story).toContain("wrapper.style.setProperty('--story', String(progress))")
    expect(story).toContain('storyStore.set(progress)')
    expect(story).toContain('storyProgress(')
  })

  it('a cena do hero recebe zoom, sol, pôr do sol e scroll do mesmo quadro da história', () => {
    const scene = read('src/home/HeroScene.tsx')
    expect(scene).toContain('useSyncExternalStore(storyStore.subscribe, storyStore.get, () => 0)')
    expect(scene).toContain('const { zoom, sun, rise, scroll } = storyAt(progress)')
    expect(scene).toContain(
      '<IsoScene label={label} zoom={zoom} sun={sun} rise={rise} scroll={scroll} />',
    )
  })

  it('o canvas sobe a câmera com o scroll somando à elevação do ponteiro', () => {
    const canvas = read('src/scene/IsoCanvas.tsx')
    expect(canvas).toContain('withScroll(orbitTargetRef.current, liveRef.current.scroll)')
    expect(canvas).toMatch(/liveRef\.current = \{ zoom, sun, rise, scroll \}/)
  })

  it('no canvas o sol desce com o pôr do sol da história, depois de nascer na entrada', () => {
    const canvas = read('src/scene/IsoCanvas.tsx')
    expect(canvas).toContain('sunScreen(liveRef.current.sun, progress.rise * liveRef.current.rise)')
  })

  it('o palco repassa o pôr do sol ao SVG e ao canvas', () => {
    const stage = read('src/scene/IsoScene.tsx')
    expect(stage).toContain('<IsoFallback label={label} zoom={zoom} sun={sun} rise={rise} />')
    expect(stage).toMatch(/<IsoCanvas[\s\S]*?rise=\{rise\}/)
  })
})
