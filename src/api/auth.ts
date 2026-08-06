import { api } from './client'
import type { TipoConta, Usuario } from '@/types'

export interface LoginPayload {
  email: string
  senha: string
}

export interface LoginResponse {
  token: string
  usuario: Usuario
}

export interface RegistroBasePayload {
  nome: string
  email: string
  senha: string
  tipo: TipoConta
}

export function login(payload: LoginPayload) {
  return api.post<LoginResponse>('/auth/login', payload)
}

export function registrar(payload: RegistroBasePayload) {
  return api.post<LoginResponse>('/auth/registro', payload)
}

export function me() {
  return api.get<Usuario>('/auth/me')
}

export function logoutRequest() {
  return api.post<void>('/auth/logout')
}
