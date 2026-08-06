import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Avatar, Badge, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui'
import { getUsoMensal, listConversas } from '@/api/messages'
import { ApiError } from '@/api/client'
import { useAuthStore } from '@/store/authStore'

export function MessagesListPage() {
  const usuario = useAuthStore((state) => state.usuario)
  const conversasQuery = useQuery({ queryKey: ['conversas'], queryFn: listConversas })
  const usoQuery = useQuery({ queryKey: ['uso-mensal'], queryFn: getUsoMensal })

  const isPremium = usuario?.plano === 'PREMIUM_PROFESSOR' || usuario?.plano === 'PREMIUM_ACADEMIA'
  const uso = usoQuery.data

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Mensagens</h1>

      {!isPremium && uso && (
        <Card className="flex items-center justify-between gap-3 border-professor/30 bg-professor/5">
          <p className="text-sm text-text-muted">
            Você iniciou <span className="font-semibold text-text">{uso.conversasIniciadas}</span> de{' '}
            {uso.limiteConversas} conversas novas este mês (plano Gratuito). Responder conversas já
            existentes não conta no limite.
          </p>
          {uso.conversasIniciadas >= uso.limiteConversas && (
            <Link to="/app/planos" className="whitespace-nowrap text-sm font-semibold text-professor">
              Ver Premium
            </Link>
          )}
        </Card>
      )}

      {conversasQuery.isLoading && <LoadingState />}
      {conversasQuery.isError && (
        <ErrorState
          message={
            conversasQuery.error instanceof ApiError
              ? conversasQuery.error.message
              : 'Não foi possível carregar suas conversas.'
          }
        />
      )}
      {conversasQuery.data && conversasQuery.data.length === 0 && (
        <EmptyState
          title="Nenhuma conversa ainda"
          description="Inicie uma conversa a partir de um perfil ou de uma vaga."
        />
      )}

      <div className="flex flex-col gap-2">
        {conversasQuery.data?.map((conversa) => (
          <Link key={conversa.id} to={`/app/mensagens/${conversa.id}`}>
            <Card interactive className="flex items-center gap-3">
              <Avatar name={conversa.participanteNome} src={conversa.participanteAvatarUrl} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-semibold">{conversa.participanteNome}</p>
                  {conversa.naoLidas > 0 && <Badge tone="professor">{conversa.naoLidas}</Badge>}
                </div>
                <p className="truncate text-sm text-text-muted">{conversa.ultimaMensagem}</p>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
