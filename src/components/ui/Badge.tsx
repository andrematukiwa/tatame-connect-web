import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export type BadgeTone = 'professor' | 'academia' | 'info' | 'success' | 'neutral'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone
}

const toneClass: Record<BadgeTone, string> = {
  professor: 'bg-professor/15 text-professor border-professor/30',
  academia: 'bg-academia/15 text-academia border-academia/30',
  info: 'bg-info/15 text-info border-info/30',
  success: 'bg-success/15 text-success border-success/30',
  neutral: 'bg-surface-2 text-text-muted border-border',
}

/** Small status pill, e.g. "Nova", "Verificado", "Professor Premium". */
export function Badge({ tone = 'neutral', className, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        toneClass[tone],
        className,
      )}
      {...rest}
    />
  )
}
