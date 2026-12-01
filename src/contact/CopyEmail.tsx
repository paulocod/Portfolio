'use client'

import { useEffect, useRef, useState } from 'react'
import Button from '../ui/Button'
import { type CopyState, clipboardWrite, createCopyFeedback, selectContents } from './copyFeedback'

type Labels = {
  copy: string
  copied: string
  failed: string
  copiedAnnounce: string
  failedAnnounce: string
}

type CopyEmailProps = {
  email: string
  targetId: string
  labels: Labels
}

const CopyEmail = ({ email, targetId, labels }: CopyEmailProps) => {
  const [state, setState] = useState<CopyState>('idle')
  const feedback = useRef<ReturnType<typeof createCopyFeedback> | null>(null)

  useEffect(() => {
    const controller = createCopyFeedback({
      write: clipboardWrite,
      select: () => selectContents(document, targetId),
      onChange: setState,
    })
    feedback.current = controller
    return () => {
      controller.dispose()
      feedback.current = null
    }
  }, [targetId])

  const label = { idle: labels.copy, copied: labels.copied, failed: labels.failed }[state]
  const announce = { idle: '', copied: labels.copiedAnnounce, failed: labels.failedAnnounce }[state]

  return (
    <span className="contact-copy">
      <Button className="contact-copy__button" onClick={() => feedback.current?.copy(email)}>
        {label}
      </Button>
      <output className="visually-hidden" aria-live="polite">
        {announce}
      </output>
    </span>
  )
}

export default CopyEmail
