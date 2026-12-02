'use client'

import { type ReactNode, type Ref, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createBodyClickCloser, headerAboveViewport } from './bodyClick'

interface RoleDisclosureProps {
  id: string
  company: string
  title: string
  bodyClassName: string
  open: boolean
  children: ReactNode
}

interface RoleDisclosureViewProps extends Omit<RoleDisclosureProps, 'open'> {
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
  bodyClassName,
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
  const toggle = <span className="experience-role__toggle" aria-hidden="true" />

  return (
    <div
      className="experience-role__details"
      data-open={enhanced && expanded ? '' : undefined}
      data-toggled={enhanced && toggled ? '' : undefined}
    >
      {enhanced ? (
        <h2 className="experience-role__heading">
          <button
            ref={buttonRef}
            type="button"
            className="experience-role__summary"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={onToggle}
          >
            <span className="experience-role__company">{company}</span>
            <span className="experience-role__title">{title}</span>
            {toggle}
          </button>
        </h2>
      ) : (
        <details ref={detailsRef} className="experience-role__disclosure" open={expanded}>
          <summary ref={summaryRef} className="experience-role__summary">
            <h2 className="experience-role__company">{company}</h2>
            <span className="experience-role__title">{title}</span>
            {toggle}
          </summary>
        </details>
      )}
      <div ref={bodyRef} id={id} className={bodyClassName}>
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
