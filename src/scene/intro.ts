export const INTRO_MS = 800

export const APPEAR_MS = 500

export const RISE_MS = 800

export const SCREEN_DELAY_MS = 450

export const SCREEN_MS = 350

export type Intro = { appear: number; rise: number; screen: number }

export const INTRO_START: Intro = { appear: 0, rise: 0, screen: 0 }

export const INTRO_DONE: Intro = { appear: 1, rise: 1, screen: 1 }

const clamp = (value: number) => Math.min(1, Math.max(0, value))

export const easeOut = (progress: number): number => 1 - (1 - clamp(progress)) ** 2

const segment = (elapsedMs: number, delayMs: number, durationMs: number): number =>
  easeOut((elapsedMs - delayMs) / durationMs)

export const introAt = (elapsedMs: number): Intro => ({
  appear: segment(elapsedMs, 0, APPEAR_MS),
  rise: segment(elapsedMs, 0, RISE_MS),
  screen: segment(elapsedMs, SCREEN_DELAY_MS, SCREEN_MS),
})
