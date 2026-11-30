export const MOTION_KEY = 'pc-motion'

export const SYSTEM_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

export interface MotionState {
  system: boolean
  paused: boolean
  reduced: boolean
}

export const resolveChoice = (stored: string | null): boolean => stored === 'reduced'

export const isReduced = ({ system, paused }: { system: boolean; paused: boolean }): boolean =>
  system || paused

export const motionBootScript = `(function(){var r=false;try{r=window.matchMedia('${SYSTEM_MOTION_QUERY}').matches}catch(e){}try{if(localStorage.getItem('${MOTION_KEY}')==='reduced')r=true}catch(e){}document.documentElement.dataset.motion=r?'reduced':'full'})()`
