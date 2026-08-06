import { cn } from '@/lib/cn'

export interface ChipMultiSelectProps {
  label?: string
  options: string[]
  value: string[]
  onChange: (value: string[]) => void
  error?: string
  accent?: 'professor' | 'academia'
}

/** Toggleable chip grid used for especialidades / estrutura multi-select fields. */
export function ChipMultiSelect({
  label,
  options,
  value,
  onChange,
  error,
  accent = 'professor',
}: ChipMultiSelectProps) {
  function toggle(option: string) {
    if (value.includes(option)) {
      onChange(value.filter((item) => item !== option))
    } else {
      onChange([...value, option])
    }
  }

  const accentVar = accent === 'academia' ? 'var(--academia)' : 'var(--professor)'

  return (
    <div className="flex flex-col gap-1.5">
      {label && <span className="text-sm font-medium text-text">{label}</span>}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = value.includes(option)
          return (
            <button
              type="button"
              key={option}
              onClick={() => toggle(option)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-sm font-medium transition-colors',
                active ? 'text-[#0c0d10]' : 'border-border bg-surface-2 text-text-muted hover:text-text',
              )}
              style={active ? { backgroundColor: accentVar, borderColor: accentVar } : undefined}
            >
              {option}
            </button>
          )
        })}
      </div>
      {error && <span className="text-xs text-professor">{error}</span>}
    </div>
  )
}
