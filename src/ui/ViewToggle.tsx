import { GridFour, Rows } from '@phosphor-icons/react/ssr'
import './view-toggle.css'

export type View = 'grid' | 'list'

type ViewToggleProps = {
  value: View
  onChange?: (view: View) => void
  name?: string
  values?: Record<View, string>
  label: string
  gridLabel: string
  listLabel: string
  disabled?: boolean
}

const ViewToggle = ({
  value,
  onChange,
  name,
  values,
  label,
  gridLabel,
  listLabel,
  disabled = false,
}: ViewToggleProps) => {
  const options = [
    { view: 'grid', text: gridLabel, Icon: GridFour },
    { view: 'list', text: listLabel, Icon: Rows },
  ] as const

  return (
    <fieldset aria-label={label} className="ui-view-toggle">
      {options.map(({ view, text, Icon }) => (
        <button
          key={view}
          type={name ? 'submit' : 'button'}
          name={name}
          value={values?.[view] ?? view}
          className="ui-view-toggle__button"
          aria-pressed={value === view}
          aria-label={text}
          title={text}
          disabled={disabled}
          onClick={onChange ? () => onChange(view) : undefined}
        >
          <Icon size={20} aria-hidden="true" />
        </button>
      ))}
    </fieldset>
  )
}

export default ViewToggle
