import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Avatar, Badge, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui'
import { FilterIcon, CloseIcon } from '@/components/icons'
import { useAuthStore } from '@/store/authStore'
import { searchAcademias } from '@/api/academia'
import { searchProfessores } from '@/api/professor'
import { ApiError } from '@/api/client'
import { FAIXA_LABELS } from '@/lib/enums'
import { SearchFilters, emptySearchFilters, type SearchFiltersState } from '@/components/search/SearchFilters'
import { MapPlaceholder } from '@/components/search/MapPlaceholder'

export function SearchPage() {
  const usuario = useAuthStore((state) => state.usuario)
  const searchingProfessores = usuario?.tipo === 'ACADEMIA'
  const location = useLocation()
  const initialCidade = (location.state as { cidade?: string } | null)?.cidade
  const [filters, setFilters] = useState<SearchFiltersState>(
    initialCidade ? { ...emptySearchFilters, cidade: initialCidade } : emptySearchFilters,
  )
  const [filtersOpen, setFiltersOpen] = useState(false)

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

  function updateFilter<K extends keyof SearchFiltersState>(key: K, value: SearchFiltersState[K]) {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  const filtersProps = {
    filters,
    onChange: updateFilter,
    searchingProfessores,
    onClear: () => setFilters(emptySearchFilters),
  }

  return (
    <div>
      {/* Spec section J: 3 fixed columns at >=1024px (filters / list with its own scroll / map),
          filters apply live. Below lg: filters move into a drawer opened by a button, list is
          full-width (map is out of scope below lg — same as the rest of this document). */}
      <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
        <h1 className="text-xl font-bold">{searchingProfessores ? 'Professores' : 'Academias'}</h1>
        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          className="flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3.5 py-2 text-sm font-semibold text-text"
        >
          <FilterIcon className="h-4 w-4" />
          Filtros
        </button>
      </div>

      <div className="lg:grid lg:grid-cols-[280px_minmax(360px,1fr)_minmax(360px,1.4fr)] lg:items-start lg:gap-6">
        <aside className="hidden lg:block">
          <Card className="lg:sticky lg:top-[88px]">
            <SearchFilters {...filtersProps} />
          </Card>
        </aside>

        <div className="min-w-0 lg:max-h-[calc(100vh-140px)] lg:overflow-y-auto lg:pr-1">
          <h1 className="mb-4 hidden text-xl font-bold lg:block">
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

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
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

        <div className="hidden lg:block lg:h-[calc(100vh-140px)]">
          <MapPlaceholder count={resultCount} />
        </div>
      </div>

      {/* Mobile/tablet filter drawer (<1024px) — same SearchFilters content as the desktop column. */}
      {filtersOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            aria-label="Fechar filtros"
            className="absolute inset-0 bg-black/60"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="relative flex h-full w-full max-w-xs flex-col gap-4 overflow-y-auto bg-surface p-4 shadow-xl">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-text">Filtros</p>
              <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Fechar">
                <CloseIcon className="h-5 w-5 text-text-muted" />
              </button>
            </div>
            <SearchFilters {...filtersProps} />
          </div>
        </div>
      )}
    </div>
  )
}
