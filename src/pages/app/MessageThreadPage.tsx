import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Avatar, Button, ErrorState, LoadingState } from '@/components/ui'
import { enviarMensagem, listConversas, listMensagens } from '@/api/messages'
import { ApiError } from '@/api/client'
import { useAuthStore } from '@/store/authStore'
import { useResolvePerfil } from '@/hooks/useResolvePerfil'
import { cn } from '@/lib/cn'

/** There's no GET /conversations/{id} on the backend, so the conversation is looked up from the (cached) list. */
export function MessageThreadPage() {
  const { conversationId } = useParams<{ conversationId: string }>()
  const usuario = useAuthStore((state) => state.usuario)
  const queryClient = useQueryClient()
  const [texto, setTexto] = useState('')
  const [sendError, setSendError] = useState<string | null>(null)
  const { resolve } = useResolvePerfil()

  const conversasQuery = useQuery({ queryKey: ['conversas'], queryFn: listConversas })
  const conversa = conversasQuery.data?.find((item) => item.id === conversationId)

  const mensagensQuery = useQuery({
    queryKey: ['mensagens', conversationId],
    queryFn: () => listMensagens(conversationId!),
    enabled: !!conversationId,
  })

  const sendMutation = useMutation({
    mutationFn: (mensagem: string) => enviarMensagem(conversationId!, mensagem),
    onSuccess: () => {
      setTexto('')
      setSendError(null)
      queryClient.invalidateQueries({ queryKey: ['mensagens', conversationId] })
    },
    onError: (error) => {
      setSendError(error instanceof ApiError ? error.message : 'Não foi possível enviar a mensagem.')
    },
  })

  if (conversasQuery.isLoading || mensagensQuery.isLoading) return <LoadingState />
  if (conversasQuery.isError || !conversa) {
    return <ErrorState message="Não foi possível carregar esta conversa." />
  }

  const outroId = conversa.participanteAId === usuario?.id ? conversa.participanteBId : conversa.participanteAId
  const outroNome = resolve(outroId)?.nome ?? 'Usuário'
  // The API returns newest first; the thread reads oldest → newest.
  const mensagens = [...(mensagensQuery.data?.content ?? [])].reverse()

  return (
    // Below lg this is a full standalone screen (fixed 70vh, back arrow to the list). At lg+ it
    // lives inside MessagesLayout's right column, which is always shown next to the persistent
    // conversation list — so it just fills that column's height and drops the back arrow (there's
    // nowhere to "go back" to, the list is already on screen).
    <div className="flex h-[70vh] flex-col lg:h-full">
      <div className="mb-3 flex items-center gap-3 border-b border-border pb-3">
        <Link to="/app/mensagens" className="text-sm text-text-muted lg:hidden">
          ←
        </Link>
        <Avatar name={outroNome} size="sm" />
        <p className="font-semibold">{outroNome}</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto py-3">
        {mensagens.map((mensagem) => {
          const isMine = mensagem.autorId === usuario?.id
          return (
            <div key={mensagem.id} className={cn('flex', isMine ? 'justify-end' : 'justify-start')}>
              <div
                className={cn(
                  'max-w-[75%] rounded-2xl px-3.5 py-2 text-sm',
                  isMine ? 'bg-professor text-[#0c0d10]' : 'border border-border bg-surface-2 text-text',
                )}
              >
                {mensagem.corpo}
              </div>
            </div>
          )
        })}
        {mensagens.length === 0 && (
          <p className="py-8 text-center text-sm text-text-muted">
            Nenhuma mensagem ainda. Diga olá!
          </p>
        )}
      </div>

      {sendError && <p className="mb-2 text-xs text-professor">{sendError}</p>}

      <form
        className="flex items-center gap-2 border-t border-border pt-3"
        onSubmit={(event) => {
          event.preventDefault()
          if (texto.trim()) sendMutation.mutate(texto.trim())
        }}
      >
        <input
          value={texto}
          onChange={(event) => setTexto(event.target.value)}
          placeholder="Escreva uma mensagem..."
          className="flex-1 rounded-lg border border-border bg-surface-2 px-3.5 py-2.5 text-sm text-text placeholder:text-text-faint focus:outline-none focus:ring-2 focus:ring-info/50"
        />
        <Button type="submit" context="professor" isLoading={sendMutation.isPending}>
          Enviar
        </Button>
      </form>
    </div>
  )
}
