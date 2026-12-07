export type UmamiConfig = {
  src: string
  websiteId: string
  domains: string
  hostUrl?: string
}

type UmamiEnv = { src?: string; id?: string; host?: string }

export type UmamiEventName =
  | 'contact-email-copy'
  | 'contact-link'
  | 'project-link'
  | 'post-share'
  | 'post-copy-link'
  | 'rss-subscribe'
  | 'resume-download'
  | 'post-video-play'

type UmamiAttributes = Record<`data-umami-event${string}`, string>

const httpsUrl = (value: string): URL | null => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url : null
  } catch {
    return null
  }
}

export const resolveUmami = (env: UmamiEnv, siteUrl: string): UmamiConfig | null => {
  const src = env.src?.trim()
  const websiteId = env.id?.trim()
  if (!src || !websiteId || !httpsUrl(src)) return null
  const host = env.host?.trim()
  const hostOrigin = host ? httpsUrl(host)?.origin : undefined
  if (host && !hostOrigin) return null
  return {
    src,
    websiteId,
    domains: new URL(siteUrl).hostname,
    ...(hostOrigin ? { hostUrl: hostOrigin } : {}),
  }
}

export const umamiEvent = (
  name: UmamiEventName,
  props: Record<string, string> = {},
): UmamiAttributes => ({
  'data-umami-event': name,
  ...Object.fromEntries(
    Object.entries(props).map(([key, value]) => [`data-umami-event-${key}`, value]),
  ),
})
