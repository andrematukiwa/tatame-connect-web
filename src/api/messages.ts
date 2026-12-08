import { api } from './client'
import type { Conversa, Mensagem, PageResponse } from '@/types'

/** GET /conversations returns a plain array — no Page envelope. */
export function listConversas() {
  return api.get<Conversa[]>('/conversations')
}

/** Starts a new conversation. Body key is `participanteBId` (the other account's user id), response is the Conversation. */
export function iniciarConversa(participanteBId: string) {
  return api.post<Conversa>('/conversations', { participanteBId })
}

/** Most recent messages shown in a thread. */
export const MENSAGENS_PAGE_SIZE = 100

/**
 * GET /conversations/{id}/messages is paginated (Page<MessageResponseDto>) and sorted
 * newest first, so page 0 always holds the latest messages. Returned newest first:
 * reverse before rendering.
 */
export function listMensagens(conversationId: string, page = 0) {
  return api.get<PageResponse<Mensagem>>(`/conversations/${conversationId}/messages`, {
    query: { page, size: MENSAGENS_PAGE_SIZE },
  })
}

export function enviarMensagem(conversationId: string, corpo: string) {
  return api.post<Mensagem>(`/conversations/${conversationId}/messages`, { corpo })
}
