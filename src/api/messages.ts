import { api } from './client'
import type { Conversa, Mensagem, UsoMensal } from '@/types'

export function listConversas() {
  return api.get<Conversa[]>('/mensagens/conversas')
}

export function getConversa(id: string) {
  return api.get<Conversa>(`/mensagens/conversas/${id}`)
}

export function listMensagens(conversaId: string) {
  return api.get<Mensagem[]>(`/mensagens/conversas/${conversaId}/mensagens`)
}

export function enviarMensagem(conversaId: string, texto: string) {
  return api.post<Mensagem>(`/mensagens/conversas/${conversaId}/mensagens`, { texto })
}

/** Starts a brand-new conversation with a target user (counts toward the free-plan monthly limit). */
export function iniciarConversa(destinatarioId: string, texto: string) {
  return api.post<Conversa>('/mensagens/conversas', { destinatarioId, texto })
}

/** Used to check remaining quota before allowing "start new conversation" actions in the UI. */
export function getUsoMensal() {
  return api.get<UsoMensal>('/mensagens/uso-mensal')
}
