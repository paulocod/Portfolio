import { GridFour, Rows } from '@phosphor-icons/react/ssr'
import './view-toggle.css'

export type View = 'grid' | 'list'

type ViewToggleProps = {
  value: View
  onChange: (view: View) => void
  label: string
  gridLabel: string
  listLabel: string
  disabled?: boolean
}

const ViewToggle = ({
  value,
  onChange,
  label,
  gridLabel,
  listLabel,
  disabled = false,
}: ViewToggleProps) => {
  const options = [
    { view: 'grid', name: gridLabel, Icon: GridFour },
    { view: 'list', name: listLabel, Icon: Rows },
  ] as const

  return (
    <fieldset aria-label={label} className="ui-view-toggle">
      {options.map(({ view, name, Icon }) => (
        <button
          key={view}
          type="button"
          className="ui-view-toggle__button"
          aria-pressed={value === view}
          aria-label={name}
          title={name}
          disabled={disabled}
          onClick={() => onChange(view)}
        >
          <Icon size={20} aria-hidden="true" />
        </button>
      ))}
    </fieldset>
  )
}

export default ViewToggle
