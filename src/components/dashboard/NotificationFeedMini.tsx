import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Card, LoadingState } from '@/components/ui'
import { listNotificacoes } from '@/api/notifications'
import { NOTIFICATION_LABELS, notificationLinkFor } from '@/lib/enums'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/lib/cn'

/** Desktop dashboard sidebar card (spec section B) — top 4 most recent notifications, read-only preview. */
export function NotificationFeedMini() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const notificacoesQuery = useQuery({
    queryKey: ['notificacoes'],
    queryFn: () => listNotificacoes({ size: 20 }),
    enabled: isAuthenticated,
    staleTime: 30_000,
  })

  const notificacoes = (notificacoesQuery.data?.content ?? []).slice(0, 4)

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">Notificações recentes</h2>
        <Link to="/app/notificacoes" className="text-xs font-semibold text-professor">
          Ver todas
        </Link>
      </div>

      {notificacoesQuery.isLoading && <LoadingState />}
      {!notificacoesQuery.isLoading && notificacoes.length === 0 && (
        <p className="text-sm text-text-muted">Nenhuma notificação por aqui ainda.</p>
      )}

      <ul className="flex flex-col gap-1">
        {notificacoes.map((notificacao) => {
          const { titulo, corpo } = NOTIFICATION_LABELS[notificacao.tipo]
          const link = notificationLinkFor(notificacao.tipo, notificacao.payload)
          const content = (
            <div
              className={cn(
                'rounded-lg px-2 py-2 text-left text-sm hover:bg-surface-2',
                !notificacao.lida && 'bg-professor/5',
              )}
            >
              <p className="font-semibold text-text">{titulo}</p>
              <p className="text-xs text-text-muted">{corpo}</p>
            </div>
          )
          return <li key={notificacao.id}>{link ? <Link to={link}>{content}</Link> : content}</li>
        })}
      </ul>
    </Card>
  )
}
