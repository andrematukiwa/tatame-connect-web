import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Avatar, Badge, Card, Input, Select, EmptyState, ErrorState, LoadingState } from '@/components/ui'
import { FilterIcon } from '@/components/icons'
import { useAuthStore } from '@/store/authStore'
import { searchAcademias } from '@/api/academia'
import { searchProfessores } from '@/api/professor'
import { ApiError } from '@/api/client'
import { FAIXA_OPTIONS, ESPECIALIDADE_OPTIONS } from '@/schemas/professorWizard'

interface Filters {
  cidade: string
  faixa: string
  especialidade: string
  valorMin: string
  valorMax: string
  distanciaKm: string
}

const emptyFilters: Filters = {
  cidade: '',
  faixa: '',
  especialidade: '',
  valorMin: '',
  valorMax: '',
  distanciaKm: '',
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
        faixa: filters.faixa || undefined,
        especialidade: filters.especialidade || undefined,
        valorMin: filters.valorMin ? Number(filters.valorMin) : undefined,
        valorMax: filters.valorMax ? Number(filters.valorMax) : undefined,
        distanciaKm: filters.distanciaKm ? Number(filters.distanciaKm) : undefined,
      }),
    enabled: searchingProfessores,
  })

  const academiasQuery = useQuery({
    queryKey: ['buscar', 'academias', filters],
    queryFn: () =>
      searchAcademias({
        cidade: filters.cidade || undefined,
        distanciaKm: filters.distanciaKm ? Number(filters.distanciaKm) : undefined,
      }),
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
                  label="Faixa"
                  placeholder="Qualquer faixa"
                  value={filters.faixa}
                  onChange={(event) => updateFilter('faixa', event.target.value)}
                  options={FAIXA_OPTIONS.map((faixa) => ({ value: faixa, label: faixa }))}
                />
                <Select
                  label="Especialidade"
                  placeholder="Qualquer especialidade"
                  value={filters.especialidade}
                  onChange={(event) => updateFilter('especialidade', event.target.value)}
                  options={ESPECIALIDADE_OPTIONS.map((item) => ({ value: item, label: item }))}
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
            <Input
              label="Distância (km)"
              type="number"
              value={filters.distanciaKm}
              onChange={(event) => updateFilter('distanciaKm', event.target.value)}
            />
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
                  <Avatar name={professor.nome} src={professor.avatarUrl} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{professor.nome}</p>
                    <p className="truncate text-xs text-text-muted">
                      Faixa {professor.faixa} · {professor.bairro}, {professor.cidade}
                    </p>
                    <p className="text-xs text-text-faint">R$ {professor.valorPretendido}/mês</p>
                  </div>
                  {professor.premium && <Badge tone="professor">Premium</Badge>}
                </Card>
              </Link>
            ))}

          {!searchingProfessores &&
            academias.map((academia) => (
              <Link key={academia.id} to={`/app/perfil/${academia.id}`}>
                <Card interactive accent={accent} className="flex items-center gap-3">
                  <Avatar name={academia.nomeFantasia} src={academia.avatarUrl} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{academia.nomeFantasia}</p>
                    <p className="truncate text-xs text-text-muted">
                      {academia.bairro}, {academia.cidade}
                    </p>
                  </div>
                  {academia.premium && <Badge tone="academia">Premium</Badge>}
                </Card>
              </Link>
            ))}
        </div>
      </div>
    </div>
  )
}
