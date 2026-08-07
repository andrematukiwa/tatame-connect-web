import { api } from './client'
import { useAuthStore } from '@/store/authStore'
import type { Especialidade, Faixa, PageResponse, Vaga, VagaStatus } from '@/types'

export interface VagaSearchParams {
  [key: string]: string | number | boolean | undefined
  cidade?: string
  faixaMinima?: Faixa
  especialidade?: Especialidade
  valorMin?: number
  valorMax?: number
  status?: VagaStatus
  page?: number
  size?: number
}

/** Matches VagaRequestDto exactly (POST /vagas, PUT /vagas/{id}). No titulo/academiaNome/cidade/bairro. */
export interface VagaPayload {
  faixaMinima: Faixa
  especialidades: Especialidade[]
  experienciaMinima: number
  valorOferecido: number
  horarios?: string
  descricao?: string
}

export function searchVagas(params: VagaSearchParams) {
  return api.get<PageResponse<Vaga>>('/vagas', { query: params })
}

export function getVaga(id: string) {
  return api.get<Vaga>(`/vagas/${id}`)
}

export function criarVaga(payload: VagaPayload) {
  return api.post<Vaga>('/vagas', payload)
}

export function atualizarVaga(id: string, payload: VagaPayload) {
  return api.put<Vaga>(`/vagas/${id}`, payload)
}

export function atualizarStatusVaga(id: string, status: VagaStatus) {
  return api.patch<Vaga>(`/vagas/${id}/status`, { status })
}

/**
 * There is no GET /vagas/me and the search endpoint has no academiaId filter,
 * so "my vagas" is reconstructed client-side: page through the public search
 * (a generous page size, since this can't be filtered server-side) and keep
 * only the ones whose academiaId matches the logged-in academia's own user
 * id (vaga.academiaId is the academia's account id — see
 * src/hooks/useResolvePerfil.ts for the full explanation). Fine for the
 * current small seed dataset; would need a real endpoint to scale.
 */
export async function listMinhasVagas(): Promise<Vaga[]> {
  const meuUserId = useAuthStore.getState().usuario?.id
  if (!meuUserId) return []
  const page = await searchVagas({ size: 200 })
  return page.content.filter((vaga) => vaga.academiaId === meuUserId)
}
