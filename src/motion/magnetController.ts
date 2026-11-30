import {
  MAGNETIC_MAX_PX,
  MAGNETIC_RADIUS_PX,
  type MagnetState,
  magneticOffset,
  magnetStep,
  type Rect,
} from './magnetic'

const POINTERS = ['mouse', 'pen']

type PointerLike = { clientX: number; clientY: number; pointerType: string }

type Inner = {
  style: { transform: string }
  dataset: Record<string, string | undefined>
}

type Target = { getBoundingClientRect: () => Rect }

export const createMagnet = ({ target, inner }: { target: Target; inner: Inner }) => {
  let state: MagnetState = { active: false }

  const apply = (command: { phase: 'follow' | 'release'; x: number; y: number }) => {
    inner.dataset.phase = command.phase
    inner.style.transform =
      command.x === 0 && command.y === 0
        ? ''
        : `translate3d(${+command.x.toFixed(2)}px, ${+command.y.toFixed(2)}px, 0)`
  }

  const step = (offset: { x: number; y: number }) => {
    const result = magnetStep(state, offset)
    state = result.state
    if (result.command) apply(result.command)
  }

  return {
    onPointerMove(event: PointerLike) {
      if (!POINTERS.includes(event.pointerType)) return
      step(
        magneticOffset({ x: event.clientX, y: event.clientY }, target.getBoundingClientRect(), {
          radius: MAGNETIC_RADIUS_PX,
          max: MAGNETIC_MAX_PX,
        }),
      )
    },
    release() {
      step({ x: 0, y: 0 })
    },
    reset() {
      state = { active: false }
      inner.style.transform = ''
      delete inner.dataset.phase
    },
  }
}
