import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Avatar, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui'
import { listConversas } from '@/api/messages'
import { ApiError } from '@/api/client'
import { useAuthStore } from '@/store/authStore'
import { useResolvePerfil } from '@/hooks/useResolvePerfil'
import type { Conversa } from '@/types'

export function MessagesListPage() {
  const conversasQuery = useQuery({ queryKey: ['conversas'], queryFn: listConversas })
  const { resolve, isLoading: resolvendoPerfis } = useResolvePerfil()
  const usuario = useAuthStore((state) => state.usuario)

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">Mensagens</h1>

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
        {conversasQuery.data?.map((conversa) => {
          const outroId = outroParticipante(conversa, usuario?.id)
          const perfil = outroId ? resolve(outroId) : undefined
          const nome = perfil?.nome ?? (resolvendoPerfis ? 'Carregando…' : 'Usuário')

          return (
            <Link key={conversa.id} to={`/app/mensagens/${conversa.id}`}>
              <Card interactive className="flex items-center gap-3">
                <Avatar name={nome} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{nome}</p>
                  <p className="truncate text-xs text-text-muted">
                    Conversa iniciada em {new Date(conversa.criadaEm).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function outroParticipante(conversa: Conversa, meuId: string | undefined): string | undefined {
  if (!meuId) return undefined
  return conversa.participanteAId === meuId ? conversa.participanteBId : conversa.participanteAId
}
