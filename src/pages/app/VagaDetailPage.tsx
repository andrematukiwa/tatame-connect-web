import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Badge, Button, Card, ErrorState, LoadingState } from '@/components/ui'
import { atualizarStatusVaga, getVaga } from '@/api/vaga'
import { iniciarConversa } from '@/api/messages'
import { ApiError } from '@/api/client'
import { useAuthStore } from '@/store/authStore'
import { useAcademiaByUserId } from '@/hooks/useResolvePerfil'
import { ESPECIALIDADE_LABELS, FAIXA_LABELS, VAGA_STATUS_LABELS } from '@/lib/enums'
import type { VagaStatus } from '@/types'

const statusOptions: VagaStatus[] = ['ABERTA', 'FECHADA']

export function VagaDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const usuario = useAuthStore((state) => state.usuario)
  const queryClient = useQueryClient()
  const [actionError, setActionError] = useState<string | null>(null)

  const vagaQuery = useQuery({
    queryKey: ['vaga', id],
    queryFn: () => getVaga(id!),
    enabled: !!id,
  })

  // vaga.academiaId is the owning academia's *account* (user) id — the same
  // id that ends up in usuario.id when that academia is logged in.
  const isOwner = usuario?.tipo === 'ACADEMIA' && vagaQuery.data?.academiaId === usuario?.id
  const academiaQuery = useAcademiaByUserId(vagaQuery.data?.academiaId)

  const statusMutation = useMutation({
    mutationFn: (status: VagaStatus) => atualizarStatusVaga(id!, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vaga', id] }),
  })

  const startConversation = useMutation({
    mutationFn: () => iniciarConversa(vagaQuery.data!.academiaId),
    onSuccess: (conversa) => navigate(`/app/mensagens/${conversa.id}`),
    onError: (error) => {
      setActionError(
        error instanceof ApiError ? error.message : 'Não foi possível iniciar a conversa. Tente novamente.',
      )
    },
  })

  if (vagaQuery.isLoading) return <LoadingState />
  if (vagaQuery.isError || !vagaQuery.data) {
    return <ErrorState message="Não foi possível carregar esta vaga." />
  }

  const vaga = vagaQuery.data

  return (
    <div className="flex flex-col gap-6">
      <Card accent="academia">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">
              {academiaQuery.data?.nome ?? (academiaQuery.isLoading ? 'Carregando…' : 'Academia')}
            </h1>
            <p className="text-xs text-text-faint">
              {academiaQuery.data?.bairro ? `${academiaQuery.data.bairro}, ` : ''}
              {academiaQuery.data?.cidade}
            </p>
          </div>
          <Badge tone={vaga.status === 'ABERTA' ? 'success' : 'neutral'}>{VAGA_STATUS_LABELS[vaga.status]}</Badge>
        </div>

        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <span>
            <span className="text-text-faint">Faixa mínima: </span>
            {FAIXA_LABELS[vaga.faixaMinima]}
          </span>
          <span>
            <span className="text-text-faint">Experiência mínima: </span>
            {vaga.experienciaMinima} ano(s)
          </span>
          <span className="font-semibold text-academia">R$ {vaga.valorOferecido}/mês</span>
        </div>

        <h3 className="mb-2 mt-4 text-sm font-semibold">Especialidades desejadas</h3>
        <div className="flex flex-wrap gap-2">
          {vaga.especialidades.map((item) => (
            <Badge key={item} tone="neutral">
              {ESPECIALIDADE_LABELS[item]}
            </Badge>
          ))}
        </div>

        {vaga.horarios && (
          <>
            <h3 className="mb-2 mt-4 text-sm font-semibold">Horários</h3>
            <p className="text-sm text-text-muted">{vaga.horarios}</p>
          </>
        )}

        {vaga.descricao && (
          <>
            <h3 className="mb-2 mt-4 text-sm font-semibold">Descrição</h3>
            <p className="text-sm text-text-muted">{vaga.descricao}</p>
          </>
        )}

        {isOwner ? (
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="text-sm text-text-muted">Status da vaga:</span>
            {statusOptions.map((status) => (
              <Button
                key={status}
                variant={vaga.status === status ? 'primary' : 'outline'}
                context="academia"
                onClick={() => statusMutation.mutate(status)}
                isLoading={statusMutation.isPending}
              >
                {VAGA_STATUS_LABELS[status]}
              </Button>
            ))}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-start gap-2">
            <Button
              context="professor"
              isLoading={startConversation.isPending}
              onClick={() => startConversation.mutate()}
            >
              Tenho interesse
            </Button>
            {actionError && <p className="max-w-xs text-xs text-professor">{actionError}</p>}
          </div>
        )}
      </Card>
    </div>
  )
}
