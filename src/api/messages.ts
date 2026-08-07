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

/** GET /conversations/{id}/messages is paginated (Page<MessageResponseDto>). */
export function listMensagens(conversationId: string) {
  return api.get<PageResponse<Mensagem>>(`/conversations/${conversationId}/messages`)
}

export function enviarMensagem(conversationId: string, corpo: string) {
  return api.post<Mensagem>(`/conversations/${conversationId}/messages`, { corpo })
}
