'use client'

import { type ReactNode, useEffect, useRef } from 'react'
import { useMedia, useReducedMotion } from '../motion/hooks'
import { STORY_QUERY, storyProgress, storyStore } from './story'
import './hero-story.css'

const HeroStory = ({ children, band }: { children: ReactNode; band: ReactNode }) => {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const wide = useMedia(STORY_QUERY)
  const reduced = useReducedMotion()
  const pinned = wide && !reduced

  useEffect(() => {
    const wrapper = wrapperRef.current
    const track = trackRef.current
    if (!pinned || !wrapper || !track) return
    let frame = 0
    const update = () => {
      frame = 0
      const progress = storyProgress(
        wrapper.getBoundingClientRect().top,
        track.getBoundingClientRect().height,
      )
      wrapper.style.setProperty('--story', String(progress))
      storyStore.set(progress)
    }
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame !== 0) cancelAnimationFrame(frame)
      wrapper.style.removeProperty('--story')
      storyStore.set(0)
    }
  }, [pinned])

  return (
    <div ref={wrapperRef} className="hero-story">
      {children}
      <div ref={trackRef} className="hero-story__track" aria-hidden="true" />
      {band}
    </div>
  )
}

export default HeroStory
