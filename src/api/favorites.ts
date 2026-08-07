import { api } from './client'
import type { Favorito } from '@/types'

/** GET /favorites returns a plain array — no Page envelope, no denormalized alvo name/tipo. */
export function listFavoritos() {
  return api.get<Favorito[]>('/favorites')
}

export function adicionarFavorito(alvoId: string) {
  return api.post<Favorito>('/favorites', { alvoId })
}

export function removerFavorito(alvoId: string) {
  return api.delete<void>(`/favorites/${alvoId}`)
}
