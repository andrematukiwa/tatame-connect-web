import { api } from './client'
import type { AcademiaPerfil, PageResponse } from '@/types'

export interface AcademiaSearchParams {
  [key: string]: string | number | boolean | undefined
  cidade?: string
  distanciaKm?: number
  page?: number
  size?: number
}

export type AcademiaCreatePayload = Omit<
  AcademiaPerfil,
  'id' | 'usuarioId' | 'verificado' | 'premium'
>

export function searchAcademias(params: AcademiaSearchParams) {
  return api.get<PageResponse<AcademiaPerfil>>('/academia/search', { query: params })
}

export function getAcademia(id: string) {
  return api.get<AcademiaPerfil>(`/academia/${id}`)
}

export function getMeuPerfilAcademia() {
  return api.get<AcademiaPerfil>('/academia/me')
}

export function criarAcademia(payload: AcademiaCreatePayload) {
  return api.post<AcademiaPerfil>('/academia', payload)
}

export function atualizarAcademia(id: string, payload: Partial<AcademiaCreatePayload>) {
  return api.patch<AcademiaPerfil>(`/academia/${id}`, payload)
}
