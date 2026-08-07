import { api } from './client'
import type { PlanoTipo, TipoConta } from '@/types'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegistroPayload {
  email: string
  password: string
  tipo: TipoConta
}

/** Formato real devolvido pelo backend (AuthController): plano, sem objeto `usuario` aninhado. */
export interface AuthResponse {
  token: string
  userId: string
  tipo: TipoConta
  plano: PlanoTipo
}

export function login(payload: LoginPayload) {
  return api.post<AuthResponse>('/auth/login', payload)
}

export function registrar(payload: RegistroPayload) {
  return api.post<AuthResponse>('/auth/register', payload)
}
