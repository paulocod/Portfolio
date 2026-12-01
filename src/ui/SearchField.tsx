import { MagnifyingGlass } from '@phosphor-icons/react/ssr'
import { type InputHTMLAttributes, useId } from 'react'
import './search-field.css'

type SearchFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'> & {
  label: string
  hideLabel?: boolean
}

const SearchField = ({ label, hideLabel = false, id, ...rest }: SearchFieldProps) => {
  const generated = useId()
  const inputId = id ?? generated

  return (
    <div className="ui-search">
      <label
        htmlFor={inputId}
        className={hideLabel ? 'ui-search__label ui-search__label--hidden' : 'ui-search__label'}
      >
        {label}
      </label>
      <div className="ui-search__box">
        <MagnifyingGlass className="ui-search__icon" size={16} aria-hidden="true" />
        <input id={inputId} type="search" className="ui-search__input" {...rest} />
      </div>
    </div>
  )
}

export default SearchField
