'use client'

import { useEffect, useRef, useState } from 'react'
import Button from '../../components/ui/Button'
import {
  type CopyState,
  clipboardWrite,
  createCopyFeedback,
  type FeedbackLabels,
  feedbackText,
  feedbackVariant,
  selectContents,
} from './copyFeedback'
import './copy-email.css'

type CopyEmailProps = {
  email: string
  targetId: string
  labels: FeedbackLabels
}

const CopyEmail = ({ email, targetId, labels }: CopyEmailProps) => {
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
    <span className="contact-copy">
      <Button
        className="contact-copy__button"
        variant={feedbackVariant(view.state)}
        onClick={() => feedback.current?.copy(email)}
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
