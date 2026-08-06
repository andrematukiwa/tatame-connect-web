import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
  accent?: 'professor' | 'academia' | 'none'
}

export function Card({ interactive, accent = 'none', className, style, ...rest }: CardProps) {
  const accentBorder =
    accent === 'professor'
      ? { borderColor: 'var(--professor)' }
      : accent === 'academia'
        ? { borderColor: 'var(--academia)' }
        : undefined

  return (
    <div
      className={cn(
        'rounded-card border border-border bg-surface p-4',
        interactive && 'transition-colors duration-150 hover:bg-surface-2 cursor-pointer',
        className,
      )}
      style={{ ...accentBorder, ...style }}
      {...rest}
    />
  )
}

export function CardHeader({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mb-3 flex items-center justify-between gap-2', className)} {...rest} />
}

export function CardTitle({ className, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-base font-semibold text-text', className)} {...rest} />
}
