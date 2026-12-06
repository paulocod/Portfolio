'use client'

import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { PlayIcon } from '@/components/ui/icons'
import { focusRing } from '@/components/ui/styles'
import { STRIPES } from '@/features/journal/post/styles'
import { umamiEvent } from '@/lib/analytics/umami'
import { embedUrl, prefersStill, SEEK_EVENT, watchUrl } from './videoSeek'

type Props = {
  id: string
  playLabel: string
  frameTitle: string
  badge: string
  children?: ReactNode
}

type Playback = { start: number; take: number }

const PostVideo = ({ id, playLabel, frameTitle, badge, children }: Props) => {
  const [playback, setPlayback] = useState<Playback | null>(null)
  const frame = useRef<HTMLDivElement>(null)
  const player = useRef<HTMLIFrameElement>(null)
  const focusOnStart = useRef(false)

  useEffect(() => {
    if (!playback || !focusOnStart.current) return
    focusOnStart.current = false
    player.current?.focus()
  }, [playback])

  useEffect(() => {
    const seek = (event: Event) => {
      const start = (event as CustomEvent<number>).detail
      setPlayback((current) => ({ start, take: (current?.take ?? 0) + 1 }))
      frame.current?.scrollIntoView({
        behavior: prefersStill() ? 'auto' : 'smooth',
        block: 'center',
      })
    }
    window.addEventListener(SEEK_EVENT, seek)
    return () => window.removeEventListener(SEEK_EVENT, seek)
  }, [])

  const play = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      return
    event.preventDefault()
    focusOnStart.current = true
    setPlayback({ start: 0, take: 1 })
  }

  return (
    <div
      className={`relative grid aspect-[16/9] place-items-center overflow-hidden border-bw border-solid border-border shadow-2 ${STRIPES}`}
      ref={frame}
    >
      {playback ? (
        <iframe
          key={playback.take}
          ref={player}
          className="absolute inset-0 size-full border-0"
          src={embedUrl(id, playback.start)}
          title={frameTitle}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <>
          {children}
          <a
            className={`relative grid size-7 place-items-center rounded-full bg-accent text-h3 text-on-accent no-underline transition-transform duration-160 ease-out motion-off:transition-none motion-on:hover:scale-[1.06] laptop:size-8 laptop:text-h2 ${focusRing}`}
            href={watchUrl(id)}
            onClick={play}
            {...umamiEvent('post-video-play')}
          >
            <PlayIcon className="size-[50%]" />
            <span className="visually-hidden">{playLabel}</span>
          </a>
          <span
            className="absolute bottom-3 left-3 hidden bg-bg px-2 py-1 font-mono text-caption tracking-label text-text-2 uppercase laptop:block"
            aria-hidden="true"
          >
            {badge}
          </span>
        </>
      )}
    </div>
  )
}

export default PostVideo
