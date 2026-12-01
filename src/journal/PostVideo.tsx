'use client'

import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { prefersStill, SEEK_EVENT, watchUrl } from './videoSeek'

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
    setPlayback({ start: 0, take: 1 })
  }

  return (
    <div className="post-video" ref={frame}>
      {playback ? (
        <iframe
          key={playback.take}
          className="post-video__frame"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&start=${playback.start}`}
          title={frameTitle}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <>
          {children}
          <a className="post-video__play" href={watchUrl(id)} onClick={play}>
            <span aria-hidden="true">▶</span>
            <span className="post-video__label">{playLabel}</span>
          </a>
          <span className="post-video__badge" aria-hidden="true">
            {badge}
          </span>
        </>
      )}
    </div>
  )
}

export default PostVideo
