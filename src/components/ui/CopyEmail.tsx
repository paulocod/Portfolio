'use client'

import { useEffect, useRef, useState } from 'react'
import Button from '@/components/ui/Button'
import { umamiEvent } from '@/lib/analytics/umami'
import { cn } from '@/lib/utils/cn'
import {
  type CopyState,
  clipboardWrite,
  createCopyFeedback,
  type FeedbackLabels,
  feedbackText,
  feedbackVariant,
  selectContents,
} from './copyFeedback'

type CopyEmailProps = {
  email: string
  targetId: string
  labels: FeedbackLabels
  className?: string
}

const CopyEmail = ({ email, targetId, labels, className }: CopyEmailProps) => {
  const [view, setView] = useState<{ state: CopyState; seq: number }>({ state: 'idle', seq: 0 })
  const feedback = useRef<ReturnType<typeof createCopyFeedback> | null>(null)

  useEffect(() => {
    const controller = createCopyFeedback({
      write: clipboardWrite,
      select: () => selectContents(document, targetId),
      onChange: (state, seq) => setView({ state, seq }),
    })
    feedback.current = controller
    return () => {
      controller.dispose()
      feedback.current = null
    }
  }, [targetId])

  const { label, announce } = feedbackText(view.state, labels, view.seq)

  return (
    <span className="hidden js:block">
      <Button
        className={cn(
          'w-full min-w-[calc(18ch+18*var(--tracking-button)+2*var(--spacing-4))] data-[variant=primary]:border-bw data-[variant=primary]:border-solid data-[variant=primary]:border-transparent',
          className,
        )}
        variant={feedbackVariant(view.state)}
        onClick={() => feedback.current?.copy(email)}
        {...umamiEvent('contact-email-copy')}
      >
        {label}
      </Button>
      <output className="visually-hidden" aria-live="polite">
        {announce}
      </output>
    </span>
  )
}

export default CopyEmail
