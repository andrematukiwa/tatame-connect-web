import { forwardRef } from 'react'
import type { TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, id, className, rows = 4, ...rest },
  ref,
) {
  const textareaId = id ?? rest.name
  return (
    <label className="flex flex-col gap-1.5" htmlFor={textareaId}>
      {label && <span className="text-sm font-medium text-text">{label}</span>}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        className={cn(
          'w-full resize-y rounded-lg border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-text placeholder:text-text-faint',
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
