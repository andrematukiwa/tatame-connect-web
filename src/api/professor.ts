import { api } from './client'
import type { Disponibilidade, Especialidade, Faixa, PageResponse, ProfessorPerfil } from '@/types'

export interface ProfessorSearchParams {
  [key: string]: string | number | boolean | undefined
  cidade?: string
  faixaMinima?: Faixa
  especialidade?: Especialidade
  valorMin?: number
  valorMax?: number
  page?: number
  size?: number
}

/** Matches ProfessorProfileRequestDto exactly (POST /professores, PUT /professores/me). */
export interface ProfessorProfilePayload {
  nome: string
  faixa: Faixa
  equipe?: string
  anosExperiencia: number
  especialidades: Especialidade[]
  disponibilidade?: Disponibilidade[]
  valorPretendido: number
  bio?: string
  cidade: string
  bairro?: string
}

export function searchProfessores(params: ProfessorSearchParams) {
  return api.get<PageResponse<ProfessorPerfil>>('/professores', { query: params })
}

export function getProfessor(id: string) {
  return api.get<ProfessorPerfil>(`/professores/${id}`)
}

export function getMeuPerfilProfessor() {
  return api.get<ProfessorPerfil>('/professores/me')
}

export function criarProfessor(payload: ProfessorProfilePayload) {
  return api.post<ProfessorPerfil>('/professores', payload)
}

export function atualizarProfessor(payload: ProfessorProfilePayload) {
  return api.put<ProfessorPerfil>('/professores/me', payload)
}
