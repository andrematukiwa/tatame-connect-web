import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { listNotificacoes, marcarComoLida } from '@/api/notifications'
import { NOTIFICATION_LABELS, notificationLinkFor } from '@/lib/enums'
import { BellIcon } from '@/components/icons'
import { LoadingState } from '@/components/ui'
import { cn } from '@/lib/cn'

/**
 * There's no dedicated notifications page/route in this app (see App.tsx) —
 * this dropdown off the bell icon in the TopBar is the only surface for
 * GET /notifications today. NotificationResponseDto has no titulo/corpo/link
 * of its own, so those are derived client-side from `tipo` + `payload`.
 */
export function NotificationsMenu() {
  const [open, setOpen] = useState(false)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const queryClient = useQueryClient()
  const containerRef = useRef<HTMLDivElement>(null)

  const notificacoesQuery = useQuery({
    queryKey: ['notificacoes'],
    queryFn: () => listNotificacoes({ size: 20 }),
    enabled: isAuthenticated,
    staleTime: 30_000,
  })

  const marcarLidaMutation = useMutation({
    mutationFn: marcarComoLida,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notificacoes'] }),
  })

  const notificacoes = notificacoesQuery.data?.content ?? []
  const naoLidas = notificacoes.filter((n) => !n.lida).length
  // Spec section G: the dropdown is a quick check — "últimas 5-6" — full history lives on
  // /app/notificacoes (linked below), not stuffed into this popover.
  const preview = notificacoes.slice(0, 6)

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        aria-label="Notificações"
        onClick={() => setOpen((current) => !current)}
        className="relative rounded-full p-2 text-text-muted hover:bg-surface-2 hover:text-text"
      >
        <BellIcon className="h-5 w-5" />
        {naoLidas > 0 && (
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-professor" />
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Fechar notificações"
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-40 mt-2 w-80 max-w-[90vw] rounded-card border border-border bg-surface p-2 shadow-lg">
            <p className="px-2 py-1 text-sm font-semibold text-text">Notificações</p>
            {notificacoesQuery.isLoading && <LoadingState />}
            {!notificacoesQuery.isLoading && notificacoes.length === 0 && (
              <p className="px-2 py-4 text-center text-sm text-text-muted">Nenhuma notificação por aqui.</p>
            )}
            <ul className="flex max-h-80 flex-col gap-1 overflow-y-auto">
              {preview.map((notificacao) => {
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

                return (
                  <li key={notificacao.id}>
                    {link ? (
                      <Link
                        to={link}
                        onClick={() => {
                          setOpen(false)
                          if (!notificacao.lida) marcarLidaMutation.mutate(notificacao.id)
                        }}
                      >
                        {content}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="w-full"
                        onClick={() => {
                          if (!notificacao.lida) marcarLidaMutation.mutate(notificacao.id)
                        }}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
            <Link
              to="/app/notificacoes"
              onClick={() => setOpen(false)}
              className="mt-1 block rounded-lg border-t border-border px-2 pt-2 pb-1 text-center text-sm font-semibold text-professor hover:bg-surface-2"
            >
              Ver todas
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
