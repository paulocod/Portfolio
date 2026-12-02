interface MediaSource {
  subscribe: (notify: () => void) => () => void
  snapshot: () => boolean
}

const sources = new Map<string, MediaSource>()

export const mediaSource = (query: string): MediaSource => {
  const cached = sources.get(query)
  if (cached) return cached
  const created: MediaSource = {
    subscribe: (notify) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', notify)
      return () => media.removeEventListener('change', notify)
    },
    snapshot: () => window.matchMedia(query).matches,
  }
  sources.set(query, created)
  return created
}
