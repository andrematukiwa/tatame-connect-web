import { cn } from '@/lib/cn'

export interface ChipOption {
  value: string
  label: string
}

export interface ChipMultiSelectProps {
  label?: string
  options: ChipOption[]
  value: string[]
  onChange: (value: string[]) => void
  error?: string
  accent?: 'professor' | 'academia'
}

/** Toggleable chip grid used for enum-based multi-select fields (especialidades, estrutura, disponibilidade...). */
export function ChipMultiSelect({
  label,
  options,
  value,
  onChange,
  error,
  accent = 'professor',
}: ChipMultiSelectProps) {
  function toggle(optionValue: string) {
    if (value.includes(optionValue)) {
      onChange(value.filter((item) => item !== optionValue))
    } else {
      onChange([...value, optionValue])
    }
  }

  const accentVar = accent === 'academia' ? 'var(--academia)' : 'var(--professor)'

  return (
    <div className="flex flex-col gap-1.5">
      {label && <span className="text-sm font-medium text-text">{label}</span>}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = value.includes(option.value)
          return (
            <button
              type="button"
              key={option.value}
              onClick={() => toggle(option.value)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-sm font-medium transition-colors',
                active ? 'text-[#0c0d10]' : 'border-border bg-surface-2 text-text-muted hover:text-text',
              )}
              style={active ? { backgroundColor: accentVar, borderColor: accentVar } : undefined}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {error && <span className="text-xs text-professor">{error}</span>}
    </div>
  )
}
