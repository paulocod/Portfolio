'use client'

import { type ReactNode, useEffect, useState } from 'react'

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
  children,
}: RoleDisclosureViewProps) => {
  const toggle = <span className="experience-role__toggle" aria-hidden="true" />

  if (!enhanced)
    return (
      <details className="experience-role__details" open={expanded}>
        <summary className="experience-role__summary">
          <h2 className="experience-role__company">{company}</h2>
          <span className="experience-role__title">{title}</span>
          {toggle}
        </summary>
        <div className={bodyClassName}>{children}</div>
      </details>
    )

  return (
    <div
      className="experience-role__details"
      data-open={expanded ? '' : undefined}
      data-toggled={toggled ? '' : undefined}
    >
      <h2 className="experience-role__heading">
        <button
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
      <div id={id} className={bodyClassName} hidden={!expanded}>
        {children}
      </div>
    </div>
  )
}

const RoleDisclosure = ({ open, ...props }: RoleDisclosureProps) => {
  const [enhanced, setEnhanced] = useState(false)
  const [expanded, setExpanded] = useState(open)
  const [toggled, setToggled] = useState(false)

  useEffect(() => {
    setEnhanced(true)
  }, [])

  return (
    <RoleDisclosureView
      {...props}
      enhanced={enhanced}
      expanded={expanded}
      toggled={toggled}
      onToggle={() => {
        setExpanded((value) => !value)
        setToggled(true)
      }}
    />
  )
}

export default RoleDisclosure
