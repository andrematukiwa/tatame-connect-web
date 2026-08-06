import { api } from './client'
import type { Notificacao } from '@/types'

export function listNotificacoes() {
  return api.get<Notificacao[]>('/notificacoes')
}

export function marcarComoLida(id: string) {
  return api.patch<Notificacao>(`/notificacoes/${id}`, { lida: true })
}

export function marcarTodasComoLidas() {
  return api.post<void>('/notificacoes/marcar-todas-lidas')
}
