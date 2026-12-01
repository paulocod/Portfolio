import { DEFAULT_SUN } from '../scene/sun'
import { MAX_ZOOM } from '../scene/view'

export const STORY_QUERY = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'

const clamp = (value: number) => Math.min(1, Math.max(0, value))

export type StoryFrame = {
  zoom: number
  sun: number
  rise: number
  scroll: number
}

export const storyAt = (progress: number): StoryFrame => {
  const p = clamp(progress)
  return {
    zoom: 1 + (MAX_ZOOM - 1) * p,
    sun: DEFAULT_SUN + (1 - DEFAULT_SUN) * p,
    rise: 1 - p,
    scroll: p,
  }
}

export const storyProgress = (top: number, trackHeight: number) =>
  trackHeight > 0 ? clamp(-top / trackHeight) : 0

export const createStoryStore = () => {
  let value = 0
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set: (next: number) => {
      if (next === value) return
      value = next
      for (const listener of listeners) listener()
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

export const storyStore = createStoryStore()
