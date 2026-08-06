import { api } from './client'
import type { PageResponse, Vaga, VagaStatus } from '@/types'

export interface VagaSearchParams {
  [key: string]: string | number | boolean | undefined
  cidade?: string
  faixaMinima?: string
  especialidade?: string
  valorMin?: number
  valorMax?: number
  page?: number
  size?: number
}

export type VagaCreatePayload = Omit<
  Vaga,
  'id' | 'academiaId' | 'academiaNome' | 'status' | 'criadoEm'
>

export function searchVagas(params: VagaSearchParams) {
  return api.get<PageResponse<Vaga>>('/vaga/search', { query: params })
}

export function listMinhasVagas() {
  return api.get<Vaga[]>('/vaga/me')
}

export function getVaga(id: string) {
  return api.get<Vaga>(`/vaga/${id}`)
}

export function criarVaga(payload: VagaCreatePayload) {
  return api.post<Vaga>('/vaga', payload)
}

export function atualizarVaga(id: string, payload: Partial<VagaCreatePayload>) {
  return api.patch<Vaga>(`/vaga/${id}`, payload)
}

export function atualizarStatusVaga(id: string, status: VagaStatus) {
  return api.patch<Vaga>(`/vaga/${id}/status`, { status })
}
