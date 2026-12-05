export const SHOW_AFTER_PX = 200

export const shouldShow = (scrollY: number): boolean => scrollY > SHOW_AFTER_PX

export const scrollBehavior = (reducedMotion: boolean): ScrollBehavior =>
  reducedMotion ? 'auto' : 'smooth'
