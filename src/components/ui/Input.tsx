import { forwardRef } from 'react'
import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, id, className, ...rest },
  ref,
) {
  const inputId = id ?? rest.name
  return (
    <label className="flex flex-col gap-1.5" htmlFor={inputId}>
      {label && <span className="text-sm font-medium text-text">{label}</span>}
      <input
        ref={ref}
        id={inputId}
        className={cn(
          'w-full rounded-lg border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-text placeholder:text-text-faint',
          'focus:outline-none focus:ring-2 focus:ring-info/50 focus:border-info',
          error && 'border-professor focus:ring-professor/40 focus:border-professor',
          className,
        )}
        aria-invalid={!!error}
        {...rest}
      />
      {hint && !error && <span className="text-xs text-text-muted">{hint}</span>}
      {error && <span className="text-xs text-professor">{error}</span>}
    </label>
  )
})
