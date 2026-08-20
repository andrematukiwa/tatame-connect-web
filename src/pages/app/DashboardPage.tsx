import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Avatar, Badge, Card, CardHeader, CardTitle, EmptyState, LoadingState, ErrorState } from '@/components/ui'
import { useAuthStore } from '@/store/authStore'
import { useMeuPerfil } from '@/hooks/useMeuPerfil'
import { useAcademiaByUserId } from '@/hooks/useResolvePerfil'
import { searchAcademias } from '@/api/academia'
import { searchProfessores } from '@/api/professor'
import { searchVagas, listMinhasVagas } from '@/api/vaga'
import { ApiError } from '@/api/client'
import { FAIXA_LABELS, VAGA_STATUS_LABELS } from '@/lib/enums'
import { UpsellCard } from '@/components/dashboard/UpsellCard'
import { NotificationFeedMini } from '@/components/dashboard/NotificationFeedMini'
import { VagaSummaryCard } from '@/components/dashboard/VagaSummaryCard'
import type { Vaga } from '@/types'

export function DashboardPage() {
  const usuario = useAuthStore((state) => state.usuario)
  const isAcademia = usuario?.tipo === 'ACADEMIA'
  const perfilQuery = useMeuPerfil()
  const primeiroNome = perfilQuery.data?.nome?.split(' ')[0]
  const isPremium = usuario?.plano === 'PREMIUM_PROFESSOR' || usuario?.plano === 'PREMIUM_ACADEMIA'

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Olá{primeiroNome ? `, ${primeiroNome}` : ''}</h1>
        <p className="text-sm text-text-muted">
          {isAcademia
            ? 'Aqui está um resumo dos professores perto de você e da sua vaga.'
            : 'Aqui está um resumo das academias perto de você e das vagas recentes.'}
        </p>
      </div>

      {/* Spec section B: 2fr/1fr grid at >=1024px — main column (summary + card grids + lists) next
          to a sidebar column (Premium upsell + recent notifications). Below lg, sidebar content just
          stacks after the main column so nothing is lost, only reordered. */}
      <div className="lg:grid lg:grid-cols-[2fr_1fr] lg:items-start lg:gap-7">
        <div className="flex flex-col gap-8">{isAcademia ? <AcademiaDashboard /> : <ProfessorDashboard />}</div>

        <div className="mt-8 flex flex-col gap-6 lg:mt-0">
          {!isPremium && <UpsellCard tipo={usuario?.tipo} />}
          <NotificationFeedMini />
        </div>
      </div>
    </div>
  )
}

function ProfessorDashboard() {
  const academiasQuery = useQuery({
    queryKey: ['dashboard', 'academias-proximas'],
    queryFn: () => searchAcademias({ page: 0, size: 5 }),
  })
  const vagasQuery = useQuery({
    queryKey: ['dashboard', 'vagas-recentes'],
    queryFn: () => searchVagas({ page: 0, size: 5 }),
  })

  return (
    <>
      <Section
        title="Academias próximas"
        viewAllTo="/app/buscar"
        items={academiasQuery.data?.content ?? []}
        isLoading={academiasQuery.isLoading}
        isError={academiasQuery.isError}
        error={academiasQuery.error}
        empty="Nenhuma academia encontrada perto de você ainda."
        renderItem={(academia) => (
          <Link key={academia.id} to={`/app/perfil/${academia.id}`}>
            <Card interactive className="flex items-center gap-3">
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
        )}
      />

      <Section
        title="Vagas recentes"
        viewAllTo="/app/vagas"
        items={vagasQuery.data?.content ?? []}
        isLoading={vagasQuery.isLoading}
        isError={vagasQuery.isError}
        error={vagasQuery.error}
        empty="Nenhuma vaga publicada ainda."
        renderItem={(vaga) => (
          <Link key={vaga.id} to={`/app/vagas/${vaga.id}`}>
            <Card interactive>
              <VagaResumo vaga={vaga} />
            </Card>
          </Link>
        )}
      />
    </>
  )
}

function VagaResumo({ vaga }: { vaga: Vaga }) {
  const academiaQuery = useAcademiaByUserId(vaga.academiaId)

  return (
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="truncate font-semibold">
          {academiaQuery.data?.nome ?? (academiaQuery.isLoading ? 'Carregando…' : 'Academia')}
        </p>
        <p className="truncate text-xs text-text-muted">Faixa mínima {FAIXA_LABELS[vaga.faixaMinima]}</p>
      </div>
      <Badge tone="professor">R$ {vaga.valorOferecido}</Badge>
    </div>
  )
}

function AcademiaDashboard() {
  const professoresQuery = useQuery({
    queryKey: ['dashboard', 'professores-proximos'],
    queryFn: () => searchProfessores({ page: 0, size: 5 }),
  })
  const minhasVagasQuery = useQuery({
    queryKey: ['minhas-vagas'],
    queryFn: listMinhasVagas,
  })

  const vagaAtiva = minhasVagasQuery.data?.find((vaga) => vaga.status === 'ABERTA')

  return (
    <>
      {vagaAtiva && <VagaSummaryCard vaga={vagaAtiva} />}

      <Section
        title="Professores próximos"
        viewAllTo="/app/buscar"
        items={professoresQuery.data?.content ?? []}
        isLoading={professoresQuery.isLoading}
        isError={professoresQuery.isError}
        error={professoresQuery.error}
        empty="Nenhum professor encontrado perto de você ainda."
        renderItem={(professor) => (
          <Link key={professor.id} to={`/app/perfil/${professor.id}`}>
            <Card interactive className="flex items-center gap-3">
              <Avatar name={professor.nome} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{professor.nome}</p>
                <p className="truncate text-xs text-text-muted">
                  Faixa {FAIXA_LABELS[professor.faixa]} · {professor.bairro ? `${professor.bairro}, ` : ''}
                  {professor.cidade}
                </p>
              </div>
            </Card>
          </Link>
        )}
      />

      <div>
        <h2 className="mb-3 text-lg font-semibold">Resumo das suas vagas</h2>
        {minhasVagasQuery.isLoading && <LoadingState />}
        {minhasVagasQuery.isError && <ErrorState message="Não foi possível carregar suas vagas." />}
        {minhasVagasQuery.data && minhasVagasQuery.data.length === 0 && (
          <EmptyState
            title="Você ainda não publicou uma vaga"
            description="Publique uma vaga para começar a receber candidaturas de professores."
          />
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]">
          {minhasVagasQuery.data?.map((vaga) => (
            <Link key={vaga.id} to={`/app/vagas/${vaga.id}`}>
              <Card interactive>
                <CardHeader>
                  <CardTitle>Faixa mínima {FAIXA_LABELS[vaga.faixaMinima]}</CardTitle>
                  <Badge tone={vaga.status === 'ABERTA' ? 'success' : 'neutral'}>
                    {VAGA_STATUS_LABELS[vaga.status]}
                  </Badge>
                </CardHeader>
                <p className="text-sm text-text-muted">R$ {vaga.valorOferecido}/mês</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}

interface SectionProps<T> {
  title: string
  viewAllTo: string
  empty: string
  items: T[]
  isLoading: boolean
  isError: boolean
  error?: unknown
  renderItem: (item: T) => ReactNode
}

function Section<T>({
  title,
  viewAllTo,
  empty,
  items,
  isLoading,
  isError,
  error,
  renderItem,
}: SectionProps<T>) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Link to={viewAllTo} className="text-sm font-semibold text-professor">
          Ver tudo
        </Link>
      </div>

      {isLoading && <LoadingState />}
      {isError && (
        <ErrorState
          message={error instanceof ApiError ? error.message : 'Não foi possível carregar os dados agora.'}
        />
      )}
      {!isLoading && !isError && items.length === 0 && <EmptyState title={empty} />}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]">
        {items.map(renderItem)}
      </div>
    </div>
  )
}
