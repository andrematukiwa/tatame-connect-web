import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card, EmptyState, ErrorState, LoadingState } from '@/components/ui'
import { listNotificacoes, marcarComoLida } from '@/api/notifications'
import { NOTIFICATION_LABELS, notificationLinkFor } from '@/lib/enums'
import { ApiError } from '@/api/client'
import { cn } from '@/lib/cn'
import type { Notificacao } from '@/types'

function groupLabel(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000)

  if (diffDays <= 0) return 'Hoje'
  if (diffDays === 1) return 'Ontem'
  if (diffDays <= 7) return 'Esta semana'
  return 'Mais antigas'
}

/**
 * Spec section G: "página completa mantém a estrutura mobile existente (abas/agrupamento por
 * data), só centralizada em coluna de leitura confortável em vez de tela cheia." There was no
 * dedicated notifications route before this — the bell dropdown was the only surface for
 * GET /notifications — so this reuses the dropdown's date-grouping idea as a real page instead of
 * converting an existing mobile screen.
 */
export function NotificationsPage() {
  const queryClient = useQueryClient()
  const notificacoesQuery = useQuery({
    queryKey: ['notificacoes', 'todas'],
    queryFn: () => listNotificacoes({ size: 100 }),
  })

  const marcarLidaMutation = useMutation({
    mutationFn: marcarComoLida,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificacoes'] })
      queryClient.invalidateQueries({ queryKey: ['notificacoes', 'todas'] })
    },
  })

  const notificacoes = notificacoesQuery.data?.content ?? []

  const groups = notificacoes.reduce<Record<string, Notificacao[]>>((acc, notificacao) => {
    const label = groupLabel(notificacao.criadoEm)
    acc[label] = acc[label] ?? []
    acc[label].push(notificacao)
    return acc
  }, {})
  const groupOrder = ['Hoje', 'Ontem', 'Esta semana', 'Mais antigas'].filter((label) => groups[label]?.length)

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-bold">Notificações</h1>

      {notificacoesQuery.isLoading && <LoadingState />}
      {notificacoesQuery.isError && (
        <ErrorState
          message={
            notificacoesQuery.error instanceof ApiError
              ? notificacoesQuery.error.message
              : 'Não foi possível carregar suas notificações.'
          }
        />
      )}
      {!notificacoesQuery.isLoading && !notificacoesQuery.isError && notificacoes.length === 0 && (
        <EmptyState
          title="Nenhuma notificação ainda"
          description="Você será avisado aqui sobre novas vagas, perfis e mensagens."
        />
      )}

      <div className="flex flex-col gap-6">
        {groupOrder.map((label) => (
          <div key={label}>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-faint">{label}</h2>
            <Card className="flex flex-col gap-1 p-2">
              {groups[label].map((notificacao) => {
                const { titulo, corpo } = NOTIFICATION_LABELS[notificacao.tipo]
                const link = notificationLinkFor(notificacao.tipo, notificacao.payload)
                const row = (
                  <div
                    className={cn(
                      'flex items-start gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-surface-2',
                      !notificacao.lida && 'bg-professor/5',
                    )}
                  >
                    {!notificacao.lida && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-professor" />}
                    <div className={cn(!notificacao.lida ? '' : 'pl-5')}>
                      <p className="text-sm font-semibold text-text">{titulo}</p>
                      <p className="text-xs text-text-muted">{corpo}</p>
                      <p className="mt-1 text-xs text-text-faint">
                        {new Date(notificacao.criadoEm).toLocaleString('pt-BR')}
                      </p>
                    </div>
                  </div>
                )
                return (
                  <div key={notificacao.id}>
                    {link ? (
                      <Link
                        to={link}
                        onClick={() => {
                          if (!notificacao.lida) marcarLidaMutation.mutate(notificacao.id)
                        }}
                      >
                        {row}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="w-full"
                        onClick={() => {
                          if (!notificacao.lida) marcarLidaMutation.mutate(notificacao.id)
                        }}
                      >
                        {row}
                      </button>
                    )}
                  </div>
                )
              })}
            </Card>
          </div>
        ))}
      </div>
    </div>
  )
}
