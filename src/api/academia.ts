import { api } from './client'
import type { AcademiaPerfil, Estrutura, PageResponse, TipoEspaco } from '@/types'

export interface AcademiaSearchParams {
  [key: string]: string | number | boolean | undefined
  cidade?: string
  page?: number
  size?: number
}

/** Matches AcademiaProfileRequestDto exactly (POST /academias, PUT /academias/me). */
export interface AcademiaProfilePayload {
  nome: string
  responsavel?: string
  tipoEspaco: TipoEspaco
  estrutura?: Estrutura[]
  enderecoAproximado?: string
  cidade: string
  bairro?: string
}

export function searchAcademias(params: AcademiaSearchParams) {
  return api.get<PageResponse<AcademiaPerfil>>('/academias', { query: params })
}

export function getAcademia(id: string) {
  return api.get<AcademiaPerfil>(`/academias/${id}`)
}

export function getMeuPerfilAcademia() {
  return api.get<AcademiaPerfil>('/academias/me')
}

export function criarAcademia(payload: AcademiaProfilePayload) {
  return api.post<AcademiaPerfil>('/academias', payload)
}

export function atualizarAcademia(payload: AcademiaProfilePayload) {
  return api.put<AcademiaPerfil>('/academias/me', payload)
}
