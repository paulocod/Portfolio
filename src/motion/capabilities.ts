export type ScenePlan = 'full' | 'lite' | 'static'

export type PlanOverride = ScenePlan | 'auto'

export type Capabilities = {
  webgl: boolean
  reducedMotion: boolean
  coarsePointer: boolean
  wide: boolean
  cores?: number
  memoryGb?: number
}

export type DeviceProbe = {
  webgl: boolean
  cores?: number
  memoryGb?: number
}

export const WIDE_QUERY = '(min-width: 768px)'

export const decideScenePlan = (c: Capabilities): ScenePlan => {
  if (!c.webgl || c.reducedMotion || !c.wide) return 'static'
  if (c.coarsePointer) return 'lite'
  const weakCpu = c.cores !== undefined && c.cores <= 4
  const weakMemory = c.memoryGb !== undefined && c.memoryGb <= 4
  return weakCpu || weakMemory ? 'lite' : 'full'
}

type ResolveInput = {
  override: PlanOverride
  probe: DeviceProbe | null
  reducedMotion: boolean
  coarsePointer: boolean
  wide: boolean
}

export const resolveScenePlan = ({
  override,
  probe,
  reducedMotion,
  coarsePointer,
  wide,
}: ResolveInput): ScenePlan => {
  if (override !== 'auto') return override
  if (!probe) return 'static'
  return decideScenePlan({
    webgl: probe.webgl,
    reducedMotion,
    coarsePointer,
    wide,
    cores: probe.cores,
    memoryGb: probe.memoryGb,
  })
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
