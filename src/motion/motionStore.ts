import { isReduced, MOTION_KEY, type MotionState, resolveChoice } from './motion'

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

interface MediaLike {
  matches: boolean
  addEventListener: (type: 'change', listener: () => void) => void
  removeEventListener: (type: 'change', listener: () => void) => void
}

const readStored = (storage: StorageLike): string | null => {
  try {
    return storage.getItem(MOTION_KEY)
  } catch {
    return null
  }
}

const writeStored = (storage: StorageLike, paused: boolean) => {
  try {
    storage.setItem(MOTION_KEY, paused ? 'reduced' : 'full')
  } catch {
    return
  }
}

const stateOf = (system: boolean, paused: boolean): MotionState => ({
  system,
  paused,
  reduced: isReduced({ system, paused }),
})

export const createMotionStore = (storage: StorageLike, doc: Document, media: MediaLike) => {
  let state = stateOf(media.matches, resolveChoice(readStored(storage)))
  const listeners = new Set<() => void>()

  const publish = (next: MotionState) => {
    state = next
    doc.documentElement.dataset.motion = next.reduced ? 'reduced' : 'full'
    for (const listener of listeners) listener()
  }

  const onSystemChange = () => publish(stateOf(media.matches, state.paused))

  return {
    get: (): MotionState => state,
    subscribe(listener: () => void) {
      if (listeners.size === 0) media.addEventListener('change', onSystemChange)
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
        if (listeners.size === 0) media.removeEventListener('change', onSystemChange)
      }
    },
    toggle() {
      if (state.system) return
      const paused = !state.paused
      writeStored(storage, paused)
      publish(stateOf(state.system, paused))
    },
  }
}
