import Link from 'next/link'
import Button from '../ui/Button'
import './error-screen.css'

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
      className={compact ? 'error-screen error-screen--compact' : 'error-screen'}
      aria-labelledby={`${id}-title`}
      lang={lang}
    >
      <div className="error-screen__dots" aria-hidden="true" />
      <div className="page-container error-screen__inner">
        <p className="error-screen__eyebrow">{copy.Eyebrow}</p>
        <Heading id={`${id}-title`} className="error-screen__title">
          {copy.Heading}
        </Heading>
        <p className="error-screen__lead">{copy.Description}</p>
        <div className="error-screen__actions">
          <Button onClick={onRetry}>{copy.Retry}</Button>
          <Link className="error-screen__home" href={homeHref} prefetch={false}>
            <span className="error-screen__home-text">{copy.Home}</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

export default ErrorScreen
