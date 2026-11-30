export type ScenePlan = 'full' | 'lite' | 'static'

export interface Capabilities {
  webgl: boolean
  reducedMotion: boolean
  coarsePointer: boolean
  width: number
  cores?: number
  memoryGb?: number
}

export const MOBILE_MAX_WIDTH = 767

export const decideScenePlan = (c: Capabilities): ScenePlan => {
  if (!c.webgl || c.reducedMotion || c.width <= MOBILE_MAX_WIDTH) return 'static'
  if (c.coarsePointer) return 'lite'
  const weakCpu = c.cores !== undefined && c.cores <= 4
  const weakMemory = c.memoryGb !== undefined && c.memoryGb <= 4
  return weakCpu || weakMemory ? 'lite' : 'full'
}

export const detectWebgl = (doc: Document): boolean => {
  try {
    const canvas = doc.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    if (!gl) return false
    if (typeof gl.getExtension === 'function') gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

let cachedWebgl: boolean | undefined

export const hasWebgl = (doc: Document): boolean => {
  cachedWebgl ??= detectWebgl(doc)
  return cachedWebgl
}
