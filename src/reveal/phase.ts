export type RevealPhase = 'pending' | 'armed' | 'shown' | 'static'

export const revealPhase = ({
  reducedMotion,
  measured,
  revealed,
}: {
  reducedMotion: boolean
  measured: boolean
  revealed: boolean
}): RevealPhase => {
  if (reducedMotion) return 'static'
  if (!measured) return revealed ? 'static' : 'pending'
  return revealed ? 'shown' : 'armed'
}

export const isEntering = (entries: { isIntersecting: boolean }[]): boolean =>
  entries.some((entry) => entry.isIntersecting)

export type HeadPhase = 'pending' | 'shown'

export const headPhase = ({
  reducedMotion,
  seen,
}: {
  reducedMotion: boolean
  seen: boolean
}): HeadPhase => (reducedMotion || seen ? 'shown' : 'pending')
