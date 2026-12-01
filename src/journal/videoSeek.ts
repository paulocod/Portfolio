export const SEEK_EVENT = 'journal:video-seek'

export const watchUrl = (id: string, seconds?: number): string =>
  `https://www.youtube.com/watch?v=${id}${seconds === undefined ? '' : `&t=${seconds}`}`

export const toSeconds = (time: string): number =>
  time
    .split(':')
    .map(Number)
    .reduce((total, part) => total * 60 + part, 0)

export const prefersStill = (): boolean =>
  document.documentElement.dataset.motion === 'reduced' ||
  document.documentElement.dataset.motion === 'paused' ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
