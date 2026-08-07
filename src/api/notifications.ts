import { api } from './client'
import type { Notificacao, PageResponse } from '@/types'

/** GET /notifications is paginated. No titulo/corpo/link — see src/lib/enums.ts for the client-side mapping. */
export function listNotificacoes(params?: { page?: number; size?: number }) {
  return api.get<PageResponse<Notificacao>>('/notifications', { query: params })
}

export function marcarComoLida(id: string) {
  return api.patch<Notificacao>(`/notifications/${id}/read`)
}
