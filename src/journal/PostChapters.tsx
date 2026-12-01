'use client'

import { type MouseEvent, useState } from 'react'
import { SEEK_EVENT, watchUrl } from './videoSeek'

type Chapter = { time: string; title: string; seconds: number }

type Props = { id: string; chapters: readonly Chapter[]; title: string }

const PostChapters = ({ id, chapters, title }: Props) => {
  const [current, setCurrent] = useState<number | null>(null)

  const seek = (index: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      return
    event.preventDefault()
    setCurrent(index)
    window.dispatchEvent(new CustomEvent(SEEK_EVENT, { detail: chapters[index].seconds }))
  }

  return (
    <nav className="post-chapters" aria-label={title}>
      <p className="post-chapters__title" aria-hidden="true">
        {title}
      </p>
      <ol className="post-chapters__list">
        {chapters.map((chapter, index) => (
          <li key={chapter.time}>
            <a
              className="post-chapters__link"
              href={watchUrl(id, chapter.seconds)}
              onClick={seek(index)}
              aria-current={current === index ? 'step' : undefined}
            >
              <b className="post-chapters__time">{chapter.time}</b>{' '}
              <span className="post-chapters__name">{chapter.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default PostChapters
