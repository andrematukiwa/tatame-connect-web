import { api } from './client'
import type { Favorito, TipoConta } from '@/types'

export function listFavoritos() {
  return api.get<Favorito[]>('/favoritos')
}

export function adicionarFavorito(alvoId: string, alvoTipo: TipoConta) {
  return api.post<Favorito>('/favoritos', { alvoId, alvoTipo })
}

export function removerFavorito(id: string) {
  return api.delete<void>(`/favoritos/${id}`)
}
