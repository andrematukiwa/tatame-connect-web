import { api } from './client'
import type { Plano, PlanoTipo } from '@/types'

export function listPlanos() {
  return api.get<Plano[]>('/planos')
}

export interface CheckoutPayload {
  planoId: PlanoTipo
  metodoPagamento: 'CARTAO' | 'PIX' | 'BOLETO'
  cartao?: {
    numero: string
    nome: string
    validade: string
    cvv: string
  }
}

export interface CheckoutResponse {
  id: string
  status: 'APROVADO' | 'PENDENTE' | 'RECUSADO'
  plano: Plano
}

/** Mocked checkout — no real payment gateway is wired up yet. */
export function checkout(payload: CheckoutPayload) {
  return api.post<CheckoutResponse>('/assinaturas/checkout', payload)
}

export function getAssinaturaAtual() {
  return api.get<CheckoutResponse | null>('/assinaturas/atual')
}
