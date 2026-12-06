'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import SearchField from '@/components/ui/SearchField'
import { focusRing } from '@/components/ui/styles'
import {
  BODY_SEARCH_MIN,
  type BodyHit,
  type BodySearchLoader,
  searchBody,
} from '@/features/journal/lib/bodySearch'
import { QUERY_MAX } from '@/features/journal/lib/journalQuery'
import { loadPagefind } from '@/features/journal/lib/loadPagefind'
import { cn } from '@/lib/utils/cn'

const DEBOUNCE_MS = 200

const HIT =
  'flex flex-col gap-1 border-bw border-solid border-divider bg-surface p-3 text-text no-underline hover:border-accent'

type Props = {
  defaultValue: string
  load?: BodySearchLoader
}

const BodySearch = ({ defaultValue, load = loadPagefind }: Props) => {
  const t = useTranslations('Journal')
  const [value, setValue] = useState(defaultValue)
  const [hits, setHits] = useState<BodyHit[] | null>(null)

  useEffect(() => {
    let current = true
    const timer = setTimeout(async () => {
      const found = await searchBody(value, load)
      if (current) setHits(found)
    }, DEBOUNCE_MS)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [value, load])

  const ready = hits !== null && value.trim().length >= BODY_SEARCH_MIN
  const shown = ready ? hits : []

  return (
    <>
      <SearchField
        label={t('SearchLabel')}
        hideLabel
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={t('SearchPlaceholder')}
        maxLength={QUERY_MAX}
      />
      <p role="status" className="sr-only">
        {ready ? t('BodySearch.Count', { count: shown.length }) : ''}
      </p>
      {shown.length > 0 && (
        <section aria-label={t('BodySearch.Title')} className="flex flex-col gap-3">
          <h2 className="m-0 font-mono text-label font-bold tracking-label text-text-2 uppercase">
            {t('BodySearch.Title')}
          </h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {shown.map((hit) => (
              <li key={hit.url}>
                <Link href={hit.url} className={cn(HIT, focusRing)}>
                  <span className="font-display text-h3 font-bold">{hit.title}</span>
                  <span className="text-sm text-text-2">
                    {hit.excerpt.map((part, index) =>
                      part.mark ? (
                        <mark
                          // biome-ignore lint/suspicious/noArrayIndexKey: partes de um trecho fixo
                          key={index}
                          className="bg-accent text-on-accent"
                        >
                          {part.text}
                        </mark>
                      ) : (
                        // biome-ignore lint/suspicious/noArrayIndexKey: partes de um trecho fixo
                        <span key={index}>{part.text}</span>
                      ),
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

export default BodySearch
