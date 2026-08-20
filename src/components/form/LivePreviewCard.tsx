import type { ReactNode } from 'react'
import { Card } from '@/components/ui'

export interface LivePreviewCardProps {
  title: string
  accent?: 'professor' | 'academia'
  children: ReactNode
}

/**
 * Spec section C ("Cadastro em wizard") — the wizard's biggest change from the
 * mobile prototype: instead of a decorative image, the right-hand column
 * shows a live preview of the profile/vaga being created, fed by the same
 * react-hook-form `watch()` values as the form on the left.
 *
 * At >=1024px it's a sticky card next to the form. Below that there's no room
 * for a side-by-side column, so per the spec it becomes a collapsible
 * "Ver prévia" panel *above* the form (closed by default) rather than
 * disappearing — same content, just a different container.
 */
export function LivePreviewCard({ title, accent = 'professor', children }: LivePreviewCardProps) {
  return (
    <>
      <div className="hidden lg:sticky lg:top-4 lg:block lg:self-start">
        <Card accent={accent}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-faint">{title}</p>
          {children}
        </Card>
      </div>

      <details className="group rounded-card border border-border bg-surface lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-text">
          Ver prévia
          <span className="text-text-faint transition-transform group-open:rotate-180">▾</span>
        </summary>
        <div className="border-t border-border p-4">{children}</div>
      </details>
    </>
  )
}
