import { MagnifyingGlass } from '@phosphor-icons/react/ssr'
import { type InputHTMLAttributes, useId } from 'react'
import { cn } from '@/lib/utils/cn'

const label = 'font-mono text-label tracking-label leading-label font-bold text-text-2 uppercase'

const box = cn(
  'flex min-h-[48px] items-center gap-3 rounded-0 border-bw border-solid border-border bg-surface px-3 py-0 text-text-2',
  'transition-[border-color,box-shadow] duration-160 ease-out motion-reduce:transition-none',
  'hover:not-focus-within:not-has-[input:disabled,input[aria-invalid=true]]:border-text',
  'focus-within:border-focus focus-within:shadow-[0_0_0_3px_var(--focus)]',
  'has-[input[aria-invalid=true]]:border-accent',
  'has-[input:disabled]:border-dotted has-[input:disabled]:bg-transparent',
)

const input = cn(
  'w-full min-w-0 flex-1 self-stretch rounded-0 border-0 bg-transparent p-0 font-mono text-sm text-text',
  'placeholder:text-text-2 disabled:cursor-not-allowed disabled:text-text-2',
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-transparent',
  '[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:appearance-none',
)

type SearchFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'> & {
  label: string
  hideLabel?: boolean
}

const SearchField = ({ label: text, hideLabel = false, id, ...rest }: SearchFieldProps) => {
  const generated = useId()
  const inputId = id ?? generated

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className={cn(label, hideLabel && 'sr-only')}>
        {text}
      </label>
      <div className={box}>
        <MagnifyingGlass className="pointer-events-none shrink-0" size={16} aria-hidden="true" />
        <input id={inputId} type="search" className={input} {...rest} />
      </div>
    </div>
  )
}

export default SearchField
