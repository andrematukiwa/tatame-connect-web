import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Avatar, Button, ErrorState, LoadingState } from '@/components/ui'
import { enviarMensagem, getConversa, listMensagens } from '@/api/messages'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/lib/cn'

export function MessageThreadPage() {
  const { conversationId } = useParams<{ conversationId: string }>()
  const usuario = useAuthStore((state) => state.usuario)
  const queryClient = useQueryClient()
  const [texto, setTexto] = useState('')

  const conversaQuery = useQuery({
    queryKey: ['conversa', conversationId],
    queryFn: () => getConversa(conversationId!),
    enabled: !!conversationId,
  })

  const mensagensQuery = useQuery({
    queryKey: ['mensagens', conversationId],
    queryFn: () => listMensagens(conversationId!),
    enabled: !!conversationId,
  })

  const sendMutation = useMutation({
    mutationFn: (mensagem: string) => enviarMensagem(conversationId!, mensagem),
    onSuccess: () => {
      setTexto('')
      queryClient.invalidateQueries({ queryKey: ['mensagens', conversationId] })
      queryClient.invalidateQueries({ queryKey: ['conversas'] })
    },
  })

  if (conversaQuery.isLoading || mensagensQuery.isLoading) return <LoadingState />
  if (conversaQuery.isError || !conversaQuery.data) {
    return <ErrorState message="Não foi possível carregar esta conversa." />
  }

  const conversa = conversaQuery.data
  const mensagens = mensagensQuery.data ?? []

  return (
    <div className="flex h-[70vh] flex-col">
      <div className="mb-3 flex items-center gap-3 border-b border-border pb-3">
        <Link to="/app/mensagens" className="text-sm text-text-muted">
          ←
        </Link>
        <Avatar name={conversa.participanteNome} src={conversa.participanteAvatarUrl} size="sm" />
        <p className="font-semibold">{conversa.participanteNome}</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto py-3">
        {mensagens.map((mensagem) => {
          const isMine = mensagem.remetenteId === usuario?.id
          return (
            <div key={mensagem.id} className={cn('flex', isMine ? 'justify-end' : 'justify-start')}>
              <div
                className={cn(
                  'max-w-[75%] rounded-2xl px-3.5 py-2 text-sm',
                  isMine ? 'bg-professor text-[#0c0d10]' : 'border border-border bg-surface-2 text-text',
                )}
              >
                {mensagem.texto}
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
