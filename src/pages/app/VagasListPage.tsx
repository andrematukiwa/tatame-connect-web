import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Badge, Card, CardHeader, CardTitle, EmptyState, ErrorState, LoadingState } from '@/components/ui'
import { useAuthStore } from '@/store/authStore'
import { listMinhasVagas, searchVagas } from '@/api/vaga'
import { ApiError } from '@/api/client'
import { useAcademiaByUserId } from '@/hooks/useResolvePerfil'
import { FAIXA_LABELS, VAGA_STATUS_LABELS } from '@/lib/enums'
import type { Vaga, VagaStatus } from '@/types'

const statusTone: Record<VagaStatus, 'success' | 'neutral'> = {
  ABERTA: 'success',
  FECHADA: 'neutral',
}

export function VagasListPage() {
  const usuario = useAuthStore((state) => state.usuario)
  const isAcademia = usuario?.tipo === 'ACADEMIA'

  const vagasQuery = useQuery({
    queryKey: isAcademia ? ['minhas-vagas'] : ['vagas', 'todas'],
    queryFn: () => (isAcademia ? listMinhasVagas() : searchVagas({}).then((page) => page.content)),
  })

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">{isAcademia ? 'Minhas vagas' : 'Vagas'}</h1>
      </div>

      {vagasQuery.isLoading && <LoadingState />}
      {vagasQuery.isError && (
        <ErrorState
          message={
            vagasQuery.error instanceof ApiError
              ? vagasQuery.error.message
              : 'Não foi possível carregar as vagas agora.'
          }
        />
      )}
      {vagasQuery.data && vagasQuery.data.length === 0 && (
        <EmptyState
          title={isAcademia ? 'Você ainda não publicou nenhuma vaga' : 'Nenhuma vaga disponível agora'}
        />
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {vagasQuery.data?.map((vaga) => (
          <Link key={vaga.id} to={`/app/vagas/${vaga.id}`}>
            <VagaCard vaga={vaga} showAcademia={!isAcademia} />
          </Link>
        ))}
      </div>
    </div>
  )
}

function VagaCard({ vaga, showAcademia }: { vaga: Vaga; showAcademia: boolean }) {
  const academiaQuery = useAcademiaByUserId(showAcademia ? vaga.academiaId : undefined)

  return (
    <Card interactive>
      <CardHeader>
        <CardTitle>Faixa mínima {FAIXA_LABELS[vaga.faixaMinima]}</CardTitle>
        <Badge tone={statusTone[vaga.status]}>{VAGA_STATUS_LABELS[vaga.status]}</Badge>
      </CardHeader>
      {showAcademia && (
        <p className="text-sm text-text-muted">
          {academiaQuery.data?.nome ?? (academiaQuery.isLoading ? 'Carregando…' : 'Academia')}
          {academiaQuery.data?.cidade ? ` · ${academiaQuery.data.cidade}` : ''}
        </p>
      )}
      <p className="mt-1 text-xs text-text-faint">Experiência mínima: {vaga.experienciaMinima} ano(s)</p>
      <p className="mt-2 text-sm font-semibold text-academia">R$ {vaga.valorOferecido}/mês</p>
    </Card>
  )
}
