import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Avatar, Badge, Card, Input, Select, EmptyState, ErrorState, LoadingState } from '@/components/ui'
import { FilterIcon } from '@/components/icons'
import { useAuthStore } from '@/store/authStore'
import { searchAcademias } from '@/api/academia'
import { searchProfessores } from '@/api/professor'
import { ApiError } from '@/api/client'
import { ESPECIALIDADE_OPTIONS, FAIXA_LABELS, FAIXA_OPTIONS } from '@/lib/enums'
import type { Especialidade, Faixa } from '@/types'

interface Filters {
  cidade: string
  faixaMinima: Faixa | ''
  especialidade: Especialidade | ''
  valorMin: string
  valorMax: string
}

const emptyFilters: Filters = {
  cidade: '',
  faixaMinima: '',
  especialidade: '',
  valorMin: '',
  valorMax: '',
}

export function SearchPage() {
  const usuario = useAuthStore((state) => state.usuario)
  const searchingProfessores = usuario?.tipo === 'ACADEMIA'
  const [filters, setFilters] = useState<Filters>(emptyFilters)

  const accent = searchingProfessores ? 'professor' : 'academia'

  const professoresQuery = useQuery({
    queryKey: ['buscar', 'professores', filters],
    queryFn: () =>
      searchProfessores({
        cidade: filters.cidade || undefined,
        faixaMinima: filters.faixaMinima || undefined,
        especialidade: filters.especialidade || undefined,
        valorMin: filters.valorMin ? Number(filters.valorMin) : undefined,
        valorMax: filters.valorMax ? Number(filters.valorMax) : undefined,
      }),
    enabled: searchingProfessores,
  })

  const academiasQuery = useQuery({
    queryKey: ['buscar', 'academias', filters.cidade],
    queryFn: () => searchAcademias({ cidade: filters.cidade || undefined }),
    enabled: !searchingProfessores,
  })

  const query = searchingProfessores ? professoresQuery : academiasQuery
  const professores = useMemo(() => professoresQuery.data?.content ?? [], [professoresQuery.data])
  const academias = useMemo(() => academiasQuery.data?.content ?? [], [academiasQuery.data])
  const resultCount = searchingProfessores ? professores.length : academias.length

  function updateFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <aside className="w-full shrink-0 lg:w-64">
        <Card>
          <div className="mb-3 flex items-center gap-2 font-semibold">
            <FilterIcon className="h-4 w-4" />
            Filtros
          </div>
          <div className="flex flex-col gap-3">
            <Input
              label="Cidade"
              placeholder="Ex.: São Paulo"
              value={filters.cidade}
              onChange={(event) => updateFilter('cidade', event.target.value)}
            />
            {searchingProfessores && (
              <>
                <Select
                  label="Faixa mínima"
                  placeholder="Qualquer faixa"
                  value={filters.faixaMinima}
                  onChange={(event) => updateFilter('faixaMinima', event.target.value as Faixa | '')}
                  options={FAIXA_OPTIONS}
                />
                <Select
                  label="Especialidade"
                  placeholder="Qualquer especialidade"
                  value={filters.especialidade}
                  onChange={(event) => updateFilter('especialidade', event.target.value as Especialidade | '')}
                  options={ESPECIALIDADE_OPTIONS}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    label="Valor mín."
                    type="number"
                    value={filters.valorMin}
                    onChange={(event) => updateFilter('valorMin', event.target.value)}
                  />
                  <Input
                    label="Valor máx."
                    type="number"
                    value={filters.valorMax}
                    onChange={(event) => updateFilter('valorMax', event.target.value)}
                  />
                </div>
              </>
            )}
          </div>
        </Card>
      </aside>

      <div className="flex-1">
        <h1 className="mb-4 text-xl font-bold">
          {searchingProfessores ? 'Professores' : 'Academias'}
        </h1>

        {query.isLoading && <LoadingState />}
        {query.isError && (
          <ErrorState
            message={
              query.error instanceof ApiError
                ? query.error.message
                : 'Não foi possível buscar agora. Tente novamente.'
            }
          />
        )}
        {!query.isLoading && !query.isError && resultCount === 0 && (
          <EmptyState
            title="Nenhum resultado encontrado"
            description="Tente ajustar os filtros de busca."
          />
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {searchingProfessores &&
            professores.map((professor) => (
              <Link key={professor.id} to={`/app/perfil/${professor.id}`}>
                <Card interactive accent={accent} className="flex items-center gap-3">
                  <Avatar name={professor.nome} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{professor.nome}</p>
                    <p className="truncate text-xs text-text-muted">
                      Faixa {FAIXA_LABELS[professor.faixa]} · {professor.bairro ? `${professor.bairro}, ` : ''}
                      {professor.cidade}
                    </p>
                    <p className="text-xs text-text-faint">R$ {professor.valorPretendido}/mês</p>
                  </div>
                </Card>
              </Link>
            ))}

          {!searchingProfessores &&
            academias.map((academia) => (
              <Link key={academia.id} to={`/app/perfil/${academia.id}`}>
                <Card interactive accent={accent} className="flex items-center gap-3">
                  <Avatar name={academia.nome} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{academia.nome}</p>
                    <p className="truncate text-xs text-text-muted">
                      {academia.bairro ? `${academia.bairro}, ` : ''}
                      {academia.cidade}
                    </p>
                  </div>
                  {academia.verificado && <Badge tone="info">Verificado</Badge>}
                </Card>
              </Link>
            ))}
        </div>
      </div>
    </div>
  )
}
