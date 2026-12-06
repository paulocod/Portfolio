'use client'

import { useEffect, useState } from 'react'
import { SHARE_ITEM } from '@/features/journal/post/styles'
import { umamiEvent } from '@/lib/analytics/umami'

type Props = { label: string; copied: string; failed: string }

type State = 'idle' | 'copied' | 'failed'

const RESET_MS = 2000

const CopyLink = ({ label, copied, failed }: Props) => {
  const [state, setState] = useState<State>('idle')

  useEffect(() => {
    if (state === 'idle') return
    const timer = window.setTimeout(() => setState('idle'), RESET_MS)
    return () => window.clearTimeout(timer)
  }, [state])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}`)
      setState('copied')
    } catch {
      setState('failed')
    }
  }

  const message = state === 'copied' ? copied : state === 'failed' ? failed : ''

  return (
    <>
      <button
        className={SHARE_ITEM}
        type="button"
        onClick={copy}
        data-state={state}
        {...umamiEvent('post-copy-link')}
      >
        {state === 'idle' ? label : message}
      </button>
      <span className="visually-hidden" role="status">
        {message}
      </span>
    </>
  )
}

export default CopyLink
