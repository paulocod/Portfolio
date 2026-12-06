import { GridFour, Rows } from '@phosphor-icons/react/ssr'
import { cn } from '@/lib/utils/cn'
import { colorTransition, focusRing } from './styles'

export type View = 'grid' | 'list'

const group = cn(
  'ui-view-toggle m-0 inline-flex min-w-0 rounded-0 border-bw border-solid border-border p-0 shadow-2',
  'has-disabled:border-dotted has-disabled:shadow-none',
)

const toggle = cn(
  'ui-view-toggle__button inline-flex size-[46px] cursor-pointer items-center justify-center rounded-0 border-0 border-solid border-border bg-bg p-0 text-text [&_svg]:size-[16px]',
  'not-first:border-l-bw',
  'enabled:not-aria-pressed:hover:bg-elevated enabled:not-aria-pressed:active:bg-surface enabled:aria-pressed:bg-text enabled:aria-pressed:text-bg',
  'disabled:cursor-not-allowed disabled:bg-transparent disabled:text-text-2 disabled:aria-pressed:shadow-[inset_0_calc(var(--bw)*-2)_0_var(--text-2)]',
  'focus-visible:relative focus-visible:z-1',
  colorTransition,
  focusRing,
)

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
    <fieldset aria-label={label} className={group}>
      {options.map(({ view, text, Icon }) => (
        <button
          key={view}
          type={name ? 'submit' : 'button'}
          name={name}
          value={values?.[view] ?? view}
          className={toggle}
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
