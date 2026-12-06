import Button from '@/components/ui/Button'
import { arrowLink, arrowLinkText } from '@/components/ui/styles'
import { cn } from '@/lib/utils/cn'

export type ErrorCopy = {
  Eyebrow: string
  Heading: string
  Description: string
  Retry: string
  Home: string
}

type Props = {
  copy: ErrorCopy
  homeHref: string
  onRetry: () => void
  id?: string
  lang?: string
  headingLevel?: 1 | 2
  compact?: boolean
}

const ErrorScreen = ({
  copy,
  homeHref,
  onRetry,
  id = 'error',
  lang,
  headingLevel = 1,
  compact = false,
}: Props) => {
  const Heading = headingLevel === 1 ? 'h1' : 'h2'

  return (
    <section
      className={cn(
        'relative min-h-[560px] overflow-hidden bg-bg text-text laptop:min-h-[640px]',
        compact && 'min-h-[auto] laptop:min-h-[auto]',
      )}
      aria-labelledby={`${id}-title`}
      lang={lang}
    >
      <div
        className="absolute inset-0 bg-[radial-gradient(circle,var(--divider)_1px,transparent_1.5px)] bg-size-[24px_24px] opacity-60"
        aria-hidden="true"
      />
      <div className="page-container relative z-1 flex flex-col gap-4 py-6 laptop:py-8">
        <p className="m-0 font-mono text-label leading-[1.5] tracking-label text-text-2 uppercase">
          {copy.Eyebrow}
        </p>
        <Heading
          id={`${id}-title`}
          className="m-0 font-display text-h2 leading-none font-bold tracking-h2 laptop:max-w-[640px]"
        >
          {copy.Heading}
        </Heading>
        <p className="m-0 max-w-[520px] font-body text-body-l leading-[1.7] text-text-2">
          {copy.Description}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4 pt-1">
          <Button onClick={onRetry}>{copy.Retry}</Button>
          <a className={arrowLink} href={homeHref}>
            <span className={arrowLinkText}>{copy.Home}</span>
          </a>
        </div>
      </div>
    </section>
  )
}

export default ErrorScreen
