'use client'

import { type MouseEvent, useState } from 'react'
import { focusRing } from '@/components/ui/styles'
import { ACCENT_LABEL } from '@/features/journal/post/styles'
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
    <nav className="flex flex-col gap-2" aria-label={title}>
      <p className={ACCENT_LABEL} aria-hidden="true">
        {title}
      </p>
      <ol className="m-0 list-none border-b-bw border-solid border-divider p-0">
        {chapters.map((chapter, index) => (
          <li key={chapter.time}>
            <a
              className={`grid min-h-[44px] grid-cols-[auto_minmax(0,1fr)] items-baseline gap-2 border-t-bw border-solid border-divider py-2 text-body text-text-2 no-underline hover:text-accent-text aria-[current]:text-text ${focusRing}`}
              href={watchUrl(id, chapter.seconds)}
              onClick={seek(index)}
              aria-current={current === index ? 'step' : undefined}
            >
              <b className="font-mono whitespace-nowrap text-accent-text">{chapter.time}</b>{' '}
              <span>{chapter.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default PostChapters
