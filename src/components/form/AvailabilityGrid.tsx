import { cn } from '@/lib/cn'
import type { DisponibilidadeSlot } from '@/types'

const DIAS: DisponibilidadeSlot['dia'][] = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB', 'DOM']
const PERIODOS: { key: DisponibilidadeSlot['periodo']; label: string }[] = [
  { key: 'MANHA', label: 'Manhã' },
  { key: 'TARDE', label: 'Tarde' },
  { key: 'NOITE', label: 'Noite' },
]

export interface AvailabilityGridProps {
  label?: string
  value: DisponibilidadeSlot[]
  onChange: (value: DisponibilidadeSlot[]) => void
  error?: string
  accent?: 'professor' | 'academia'
}

/** Day x period toggle grid for disponibilidade / horários fields. */
export function AvailabilityGrid({
  label,
  value,
  onChange,
  error,
  accent = 'professor',
}: AvailabilityGridProps) {
  const accentVar = accent === 'academia' ? 'var(--academia)' : 'var(--professor)'

  function isActive(dia: DisponibilidadeSlot['dia'], periodo: DisponibilidadeSlot['periodo']) {
    return value.some((slot) => slot.dia === dia && slot.periodo === periodo)
  }

  function toggle(dia: DisponibilidadeSlot['dia'], periodo: DisponibilidadeSlot['periodo']) {
    if (isActive(dia, periodo)) {
      onChange(value.filter((slot) => !(slot.dia === dia && slot.periodo === periodo)))
    } else {
      onChange([...value, { dia, periodo }])
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label && <span className="text-sm font-medium text-text">{label}</span>}
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[420px] border-collapse text-center text-sm">
          <thead>
            <tr>
              <th className="p-2 text-left text-xs font-medium text-text-faint"> </th>
              {DIAS.map((dia) => (
                <th key={dia} className="p-2 text-xs font-medium text-text-muted">
                  {dia}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERIODOS.map((periodo) => (
              <tr key={periodo.key} className="border-t border-border">
                <td className="p-2 text-left text-xs font-medium text-text-muted">{periodo.label}</td>
                {DIAS.map((dia) => {
                  const active = isActive(dia, periodo.key)
                  return (
                    <td key={dia} className="p-1.5">
                      <button
                        type="button"
                        onClick={() => toggle(dia, periodo.key)}
                        aria-pressed={active}
                        className={cn(
                          'h-6 w-6 rounded border border-border bg-surface-2 transition-colors',
                        )}
                        style={active ? { backgroundColor: accentVar, borderColor: accentVar } : undefined}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {error && <span className="text-xs text-professor">{error}</span>}
    </div>
  )
}
