import { useParams, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Badge, Button, Card, ErrorState, LoadingState } from '@/components/ui'
import { atualizarStatusVaga, getVaga } from '@/api/vaga'
import { iniciarConversa, getUsoMensal } from '@/api/messages'
import { useAuthStore } from '@/store/authStore'
import type { VagaStatus } from '@/types'

const statusOptions: VagaStatus[] = ['ABERTA', 'PAUSADA', 'FECHADA']

export function VagaDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const usuario = useAuthStore((state) => state.usuario)
  const queryClient = useQueryClient()

  const vagaQuery = useQuery({
    queryKey: ['vaga', id],
    queryFn: () => getVaga(id!),
    enabled: !!id,
  })

  const usoQuery = useQuery({ queryKey: ['uso-mensal'], queryFn: getUsoMensal })

  // NOTE: assumes academiaId lines up with the logged-in user's id until the
  // backend confirms whether vaga.academiaId is the academia profile id or
  // the owning usuario id — adjust once that contract is settled.
  const isOwner = usuario?.tipo === 'ACADEMIA' && vagaQuery.data?.academiaId === usuario?.id

  const statusMutation = useMutation({
    mutationFn: (status: VagaStatus) => atualizarStatusVaga(id!, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vaga', id] }),
  })

  const startConversation = useMutation({
    mutationFn: (texto: string) => iniciarConversa(vagaQuery.data!.academiaId, texto),
    onSuccess: (conversa) => navigate(`/app/mensagens/${conversa.id}`),
  })

  if (vagaQuery.isLoading) return <LoadingState />
  if (vagaQuery.isError || !vagaQuery.data) {
    return <ErrorState message="Não foi possível carregar esta vaga." />
  }

  const vaga = vagaQuery.data
  const atLimit = usoQuery.data ? usoQuery.data.conversasIniciadas >= usoQuery.data.limiteConversas : false

  return (
    <div className="flex flex-col gap-6">
      <Card accent="academia">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">{vaga.titulo}</h1>
            <p className="text-sm text-text-muted">{vaga.academiaNome}</p>
            <p className="text-xs text-text-faint">
              {vaga.bairro}, {vaga.cidade}
            </p>
          </div>
          <Badge tone={vaga.status === 'ABERTA' ? 'success' : 'neutral'}>{vaga.status}</Badge>
        </div>

        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <span>
            <span className="text-text-faint">Faixa mínima: </span>
            {vaga.faixaMinima}
          </span>
          <span className="font-semibold text-academia">R$ {vaga.valorOferecido}/mês</span>
        </div>

        <h3 className="mb-2 mt-4 text-sm font-semibold">Especialidades desejadas</h3>
        <div className="flex flex-wrap gap-2">
          {vaga.especialidades.map((item) => (
            <Badge key={item} tone="neutral">
              {item}
            </Badge>
          ))}
        </div>

        <h3 className="mb-2 mt-4 text-sm font-semibold">Perfil de professor procurado</h3>
        <p className="text-sm text-text-muted">{vaga.descricaoPerfilProcurado}</p>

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
                {status}
              </Button>
            ))}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-start gap-2">
            <Button
              context="professor"
              disabled={atLimit}
              isLoading={startConversation.isPending}
              onClick={() =>
                startConversation.mutate(`Olá, tenho interesse na vaga "${vaga.titulo}"!`)
              }
            >
              Tenho interesse
            </Button>
            {atLimit && (
              <p className="max-w-xs text-xs text-professor">
                Você atingiu o limite de 3 conversas novas este mês no plano Gratuito.{' '}
                <a href="/app/planos" className="font-semibold underline">
                  Conheça o Premium
                </a>
              </p>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
