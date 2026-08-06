import { api } from './client'
import type { PageResponse, ProfessorPerfil } from '@/types'

export interface ProfessorSearchParams {
  [key: string]: string | number | boolean | undefined
  cidade?: string
  faixa?: string
  especialidade?: string
  valorMin?: number
  valorMax?: number
  distanciaKm?: number
  page?: number
  size?: number
}

export type ProfessorCreatePayload = Omit<
  ProfessorPerfil,
  'id' | 'usuarioId' | 'verificado' | 'premium' | 'certificados'
>

export function searchProfessores(params: ProfessorSearchParams) {
  return api.get<PageResponse<ProfessorPerfil>>('/professor/search', { query: params })
}

export function getProfessor(id: string) {
  return api.get<ProfessorPerfil>(`/professor/${id}`)
}

export function getMeuPerfilProfessor() {
  return api.get<ProfessorPerfil>('/professor/me')
}

export function criarProfessor(payload: ProfessorCreatePayload) {
  return api.post<ProfessorPerfil>('/professor', payload)
}

export function atualizarProfessor(id: string, payload: Partial<ProfessorCreatePayload>) {
  return api.patch<ProfessorPerfil>(`/professor/${id}`, payload)
}

export function enviarCertificado(professorId: string, arquivo: File) {
  const formData = new FormData()
  formData.append('arquivo', arquivo)
  return api.post<ProfessorPerfil>(`/professor/${professorId}/certificados`, formData, {
    isFormData: true,
  })
}
