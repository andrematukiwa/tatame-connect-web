import { Input, Select } from '@/components/ui'
import { FilterIcon } from '@/components/icons'
import { ESPECIALIDADE_OPTIONS, FAIXA_OPTIONS } from '@/lib/enums'
import type { Especialidade, Faixa } from '@/types'

export interface SearchFiltersState {
  cidade: string
  faixaMinima: Faixa | ''
  especialidade: Especialidade | ''
  valorMin: string
  valorMax: string
}

export const emptySearchFilters: SearchFiltersState = {
  cidade: '',
  faixaMinima: '',
  especialidade: '',
  valorMin: '',
  valorMax: '',
}

/**
 * Spec section J: filters apply live (no "Aplicar" button) — every field here writes straight into
 * the parent's state, which feeds the query directly. Shared between the always-visible lg: column
 * and the <lg: drawer so there's exactly one implementation of the filter fields themselves.
 */
export function SearchFilters({
  filters,
  onChange,
  searchingProfessores,
  onClear,
}: {
  filters: SearchFiltersState
  onChange: <K extends keyof SearchFiltersState>(key: K, value: SearchFiltersState[K]) => void
  searchingProfessores: boolean
  onClear: () => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold">
          <FilterIcon className="h-4 w-4" />
          Filtros
        </div>
        <button type="button" onClick={onClear} className="text-xs font-semibold text-professor">
          Limpar
        </button>
      </div>

      <Input
        label="Cidade"
        placeholder="Ex.: São Paulo"
        value={filters.cidade}
        onChange={(event) => onChange('cidade', event.target.value)}
      />
      {searchingProfessores && (
        <>
          <Select
            label="Faixa mínima"
            placeholder="Qualquer faixa"
            value={filters.faixaMinima}
            onChange={(event) => onChange('faixaMinima', event.target.value as Faixa | '')}
            options={FAIXA_OPTIONS}
          />
          <Select
            label="Especialidade"
            placeholder="Qualquer especialidade"
            value={filters.especialidade}
            onChange={(event) => onChange('especialidade', event.target.value as Especialidade | '')}
            options={ESPECIALIDADE_OPTIONS}
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Valor mín."
              type="number"
              value={filters.valorMin}
              onChange={(event) => onChange('valorMin', event.target.value)}
            />
            <Input
              label="Valor máx."
              type="number"
              value={filters.valorMax}
              onChange={(event) => onChange('valorMax', event.target.value)}
            />
          </div>
        </>
      )}
    </div>
  )
}
