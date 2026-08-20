import type { ReactNode } from 'react'

/** Spec section E ("Editar perfil") — groups related fields under a title instead of one long loose list. */
export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 last:border-0 last:pb-0">
      <h2 className="text-sm font-semibold text-text">{title}</h2>
      {children}
    </div>
  )
}
