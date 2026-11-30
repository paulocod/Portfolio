const SKEW = 30

export const CURTAIN_MS = 360

export const FADE_STEP_MS = 60

export const CURTAIN_SAMPLES = 16

const EASE_IN = 'cubic-bezier(0.11, 0, 0.5, 0)'

const EASE_OUT = 'cubic-bezier(0.5, 1, 0.89, 1)'

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

const pct = (value: number) => `${+clamp(value, 0, 100).toFixed(2)}%`

const edges = (progress: number) => {
  const lead = clamp(progress) * (100 + SKEW)
  return { lead, trail: lead - SKEW }
}

export const curtainEnter = (progress: number): string => {
  const { lead, trail } = edges(progress)
  return `polygon(0% 0%, ${pct(lead)} 0%, ${pct(trail)} 100%, 0% 100%)`
}

export const curtainExit = (progress: number): string => {
  const { lead, trail } = edges(progress)
  return `polygon(${pct(lead)} 0%, 100% 0%, 100% 100%, ${pct(trail)} 100%)`
}

export type CurtainKeyframe = { clipPath: string; opacity?: number }

export type CurtainStep = {
  duration: number
  easing: string
  keyframes: CurtainKeyframe[]
}

export type CurtainPlan = { enter: CurtainStep; exit: CurtainStep }

const sampled = (shape: (progress: number) => string): CurtainKeyframe[] =>
  Array.from({ length: CURTAIN_SAMPLES + 1 }, (_, index) => ({
    clipPath: shape(index / CURTAIN_SAMPLES),
  }))

export const curtainPlan = (reducedMotion: boolean): CurtainPlan => {
  if (reducedMotion) {
    return {
      enter: {
        duration: FADE_STEP_MS,
        easing: 'linear',
        keyframes: [
          { clipPath: 'none', opacity: 0 },
          { clipPath: 'none', opacity: 1 },
        ],
      },
      exit: {
        duration: FADE_STEP_MS,
        easing: 'linear',
        keyframes: [
          { clipPath: 'none', opacity: 1 },
          { clipPath: 'none', opacity: 0 },
        ],
      },
    }
  }
  return {
    enter: {
      duration: CURTAIN_MS,
      easing: EASE_IN,
      keyframes: sampled(curtainEnter),
    },
    exit: {
      duration: CURTAIN_MS,
      easing: EASE_OUT,
      keyframes: sampled(curtainExit),
    },
  }
}
