import { forwardRef } from 'react'
import type { SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  hint?: string
  options: SelectOption[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, id, className, options, placeholder, ...rest },
  ref,
) {
  const selectId = id ?? rest.name
  return (
    <label className="flex flex-col gap-1.5" htmlFor={selectId}>
      {label && <span className="text-sm font-medium text-text">{label}</span>}
      <select
        ref={ref}
        id={selectId}
        className={cn(
          'w-full rounded-lg border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-text',
          'focus:outline-none focus:ring-2 focus:ring-info/50 focus:border-info',
          error && 'border-professor focus:ring-professor/40 focus:border-professor',
          className,
        )}
        aria-invalid={!!error}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled hidden>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && !error && <span className="text-xs text-text-muted">{hint}</span>}
      {error && <span className="text-xs text-professor">{error}</span>}
    </label>
  )
})
