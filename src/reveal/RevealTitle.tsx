'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from '../motion/hooks'
import { groupIntoLines } from './lines'
import { revealPhase } from './phase'
import RevealLines from './RevealLines'
import { useInViewOnce } from './useInViewOnce'
import { keyedWords, splitWords } from './words'

type Tag = 'h1' | 'h2' | 'h3' | 'p'

type Props = {
  text: string
  as?: Tag
  className?: string
}

const RESIZE_DEBOUNCE_MS = 150

const RevealTitle = ({ text, as: Tag = 'h2', className }: Props) => {
  const words = useMemo(() => splitWords(text), [text])
  const keyed = useMemo(() => keyedWords(words), [words])
  const reducedMotion = useReducedMotion()
  const rootRef = useRef<HTMLHeadingElement & HTMLParagraphElement>(null)
  const [lines, setLines] = useState<number[][] | null>(null)
  const [fontsReady, setFontsReady] = useState(false)
  const measured = lines !== null
  const inView = useInViewOnce(rootRef, measured && !reducedMotion)
  const [revealed, setRevealed] = useState(false)
  const phase = revealPhase({ reducedMotion, measured, revealed })

  useEffect(() => {
    if (inView) setRevealed(true)
  }, [inView])

  useEffect(() => {
    let alive = true
    document.fonts.ready.then(() => {
      if (alive) setFontsReady(true)
    })
    return () => {
      alive = false
    }
  }, [])

  useLayoutEffect(() => {
    if (reducedMotion || !fontsReady || measured) return
    const root = rootRef.current
    if (!root) return
    const spans = Array.from(root.querySelectorAll<HTMLSpanElement>('[data-word]'))
    setLines(groupIntoLines(spans.map((span) => span.offsetTop)))
  }, [reducedMotion, fontsReady, measured])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let width = root.clientWidth
    let timer: ReturnType<typeof setTimeout> | undefined
    const onResize = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (root.clientWidth === width) return
        width = root.clientWidth
        setLines(null)
      }, RESIZE_DEBOUNCE_MS)
    }
    window.addEventListener('resize', onResize)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <Tag
      ref={rootRef}
      className={className ? `reveal-title ${className}` : 'reveal-title'}
      data-state={phase}
    >
      {lines === null || reducedMotion ? (
        keyed.map(({ word, key }, index) => (
          <span key={key} data-word="">
            {word}
            {index < keyed.length - 1 ? ' ' : ''}
          </span>
        ))
      ) : (
        <RevealLines text={text} words={words} lines={lines} />
      )}
    </Tag>
  )
}

export default RevealTitle
