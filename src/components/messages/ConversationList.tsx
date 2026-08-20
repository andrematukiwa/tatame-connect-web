import { NavLink } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Avatar, EmptyState, ErrorState, LoadingState } from '@/components/ui'
import { listConversas } from '@/api/messages'
import { ApiError } from '@/api/client'
import { useAuthStore } from '@/store/authStore'
import { useResolvePerfil } from '@/hooks/useResolvePerfil'
import { cn } from '@/lib/cn'
import type { Conversa } from '@/types'

function outroParticipante(conversa: Conversa, meuId: string | undefined): string | undefined {
  if (!meuId) return undefined
  return conversa.participanteAId === meuId ? conversa.participanteBId : conversa.participanteAId
}

/**
 * The list-of-conversations half of the inbox (spec section K). Shared by the mobile full-page
 * list and the desktop persistent left column — same query, same rows, just a different container
 * around it (see MessagesLayout / the mobile index route).
 */
export function ConversationList({ variant = 'page' }: { variant?: 'page' | 'pane' }) {
  const conversasQuery = useQuery({ queryKey: ['conversas'], queryFn: listConversas })
  const { resolve, isLoading: resolvendoPerfis } = useResolvePerfil()
  const usuario = useAuthStore((state) => state.usuario)

  return (
    <div className="flex flex-col gap-2">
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

      {conversasQuery.data?.map((conversa) => {
        const outroId = outroParticipante(conversa, usuario?.id)
        const perfil = outroId ? resolve(outroId) : undefined
        const nome = perfil?.nome ?? (resolvendoPerfis ? 'Carregando…' : 'Usuário')

        return (
          <NavLink
            key={conversa.id}
            to={`/app/mensagens/${conversa.id}`}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-surface-2',
                variant === 'page' && 'border border-border px-3 py-3',
                isActive && variant === 'pane' && 'bg-surface-2',
              )
            }
          >
            <Avatar name={nome} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{nome}</p>
              <p className="truncate text-xs text-text-muted">
                Conversa iniciada em {new Date(conversa.criadaEm).toLocaleDateString('pt-BR')}
              </p>
            </div>
          </NavLink>
        )
      })}
    </div>
  )
}
