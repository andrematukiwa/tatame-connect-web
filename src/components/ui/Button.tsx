import { forwardRef } from 'react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'outline' | 'ghost'
export type ButtonContext = 'professor' | 'academia' | 'neutral'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  context?: ButtonContext
  fullWidth?: boolean
  isLoading?: boolean
}

const contextAccent: Record<ButtonContext, string> = {
  professor: 'var(--professor)',
  academia: 'var(--academia)',
  neutral: 'var(--text)',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    context = 'professor',
    fullWidth,
    isLoading,
    className,
    style,
    disabled,
    children,
    ...rest
  },
  ref,
) {
  const accent = contextAccent[context]

  const base =
    'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2'

  const variantClass: Record<ButtonVariant, string> = {
    primary: 'text-[#0c0d10] hover:brightness-110',
    outline: 'bg-transparent border hover:bg-surface-2',
    ghost: 'bg-transparent hover:bg-surface-2',
  }

  const variantStyle: Record<ButtonVariant, React.CSSProperties> = {
    primary: { backgroundColor: accent, color: '#0c0d10' },
    outline: { borderColor: accent, color: accent, borderWidth: 1 },
    ghost: { color: accent },
  }

  return (
    <button
      ref={ref}
      className={cn(base, variantClass[variant], fullWidth && 'w-full', className)}
      style={{ ...variantStyle[variant], ...style }}
      disabled={disabled || isLoading}
      {...rest}
    >
      {isLoading && (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  )
})
