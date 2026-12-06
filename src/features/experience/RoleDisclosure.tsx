'use client'

import { type ReactNode, type Ref, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { focusRing } from '@/components/ui/styles'
import { createBodyClickCloser, headerAboveViewport } from './bodyClick'

const SUMMARY = `group/summary grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 py-3 laptop:min-h-[96px] laptop:grid-cols-[minmax(0,1fr)_240px_44px] laptop:items-center laptop:gap-x-4 laptop:py-0 [&::-webkit-details-marker]:hidden ${focusRing}`

const COMPANY =
  'col-start-1 m-0 font-display text-[2.25rem] leading-[0.95] font-bold tracking-[-0.04em] wrap-anywhere uppercase laptop:leading-none'

const TITLE =
  'col-start-1 font-mono text-label tracking-label text-text-2 uppercase laptop:col-start-2'

const BODY =
  'flex flex-col gap-3 pt-2 pb-4 data-[with-image]:laptop:grid data-[with-image]:laptop:grid-cols-[minmax(0,1fr)_340px] data-[with-image]:laptop:gap-5 laptop:pt-1 laptop:pb-5 [&[hidden=until-found]]:py-0 [&[hidden]:not([hidden=until-found])]:hidden [details:not([open])+&]:hidden [details[open]+&]:motion-on:animate-experience-rise group-[[data-toggled][data-open]]/details:motion-on:animate-experience-rise'

type RoleDisclosureProps = {
  id: string
  company: string
  title: string
  withImage?: boolean
  open: boolean
  children: ReactNode
}

type RoleDisclosureViewProps = Omit<RoleDisclosureProps, 'open'> & {
  enhanced: boolean
  expanded: boolean
  toggled: boolean
  onToggle: () => void
  detailsRef?: Ref<HTMLDetailsElement>
  summaryRef?: Ref<HTMLElement>
  buttonRef?: Ref<HTMLButtonElement>
  bodyRef?: Ref<HTMLDivElement>
}

export const RoleDisclosureView = ({
  id,
  company,
  title,
  withImage,
  enhanced,
  expanded,
  toggled,
  onToggle,
  detailsRef,
  summaryRef,
  buttonRef,
  bodyRef,
  children,
}: RoleDisclosureViewProps) => {
  const toggle = (
    <span
      className="col-start-2 row-span-2 row-start-1 box-border grid size-[40px] place-items-center rounded-full border-bw border-solid border-border font-mono text-body text-text transition-[background-color,border-color,color] duration-160 ease-out before:content-['+'] group-open/disclosure:before:content-['–'] group-data-[open]/details:before:content-['–'] group-hover/summary:border-accent group-hover/summary:bg-accent group-hover/summary:text-on-accent group-focus-visible/summary:border-accent group-focus-visible/summary:bg-accent group-focus-visible/summary:text-on-accent motion-reduce:transition-none laptop:col-start-3 laptop:row-span-1 laptop:row-start-1 laptop:size-[44px] laptop:border-divider"
      aria-hidden="true"
    />
  )

  return (
    <div
      className="group/details col-start-3 row-start-1 min-w-0 border-t-bw border-solid border-divider group-last/role:border-b-bw"
      data-open={enhanced && expanded ? '' : undefined}
      data-toggled={enhanced && toggled ? '' : undefined}
    >
      {enhanced ? (
        <h2 className="m-0 [font:inherit]">
          <button
            ref={buttonRef}
            type="button"
            className={`${SUMMARY} w-full border-0 bg-transparent px-0 text-start text-inherit [font:inherit] focus:not-focus-visible:outline-none`}
            aria-expanded={expanded}
            aria-controls={id}
            onClick={onToggle}
          >
            <span className={COMPANY}>{company}</span>
            <span className={TITLE}>{title}</span>
            {toggle}
          </button>
        </h2>
      ) : (
        <details ref={detailsRef} className="group/disclosure" open={expanded}>
          <summary ref={summaryRef} className={SUMMARY}>
            <h2 className={COMPANY}>{company}</h2>
            <span className={TITLE}>{title}</span>
            {toggle}
          </summary>
        </details>
      )}
      <div ref={bodyRef} id={id} className={BODY} data-with-image={withImage ? '' : undefined}>
        {children}
      </div>
    </div>
  )
}

const RoleDisclosure = ({ open, ...props }: RoleDisclosureProps) => {
  const [enhanced, setEnhanced] = useState(false)
  const [expanded, setExpanded] = useState(open)
  const [toggled, setToggled] = useState(false)
  const details = useRef<HTMLDetailsElement>(null)
  const summary = useRef<HTMLElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const refocus = useRef(false)
  const revealHeader = useRef(false)

  useEffect(() => {
    refocus.current = document.activeElement === summary.current
    setExpanded(details.current?.open ?? open)
    setEnhanced(true)
  }, [open])

  useLayoutEffect(() => {
    if (!enhanced || !refocus.current) return
    refocus.current = false
    button.current?.focus()
  }, [enhanced])

  useLayoutEffect(() => {
    const node = body.current
    if (!enhanced || !node) return
    if (expanded) node.removeAttribute('hidden')
    else node.setAttribute('hidden', 'onbeforematch' in node ? 'until-found' : '')
    const header = button.current
    if (expanded || !revealHeader.current || !header) return
    revealHeader.current = false
    if (headerAboveViewport(header.getBoundingClientRect()))
      header.scrollIntoView({ block: 'nearest', behavior: 'auto' })
  }, [enhanced, expanded])

  useEffect(() => {
    const node = body.current
    if (!enhanced || !expanded || !node) return
    const closer = createBodyClickCloser({
      readSelection: () => window.getSelection()?.toString() ?? '',
      onClose: () => {
        revealHeader.current = true
        setExpanded(false)
        setToggled(true)
      },
    })
    const close = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null
      closer.click({ detail: event.detail, target })
    }
    node.addEventListener('click', close)
    node.addEventListener('dblclick', closer.cancel)
    return () => {
      closer.cancel()
      node.removeEventListener('click', close)
      node.removeEventListener('dblclick', closer.cancel)
    }
  }, [enhanced, expanded])

  useEffect(() => {
    const node = body.current
    if (!node) return
    const reveal = () => setExpanded(true)
    node.addEventListener('beforematch', reveal)
    return () => node.removeEventListener('beforematch', reveal)
  }, [])

  return (
    <RoleDisclosureView
      {...props}
      enhanced={enhanced}
      expanded={expanded}
      toggled={toggled}
      detailsRef={details}
      summaryRef={summary}
      buttonRef={button}
      bodyRef={body}
      onToggle={() => {
        setExpanded((value) => !value)
        setToggled(true)
      }}
    />
  )
}

export default RoleDisclosure
