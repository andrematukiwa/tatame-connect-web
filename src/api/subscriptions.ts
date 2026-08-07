import { api } from './client'
import type { Assinatura, PlanoTipo } from '@/types'

/** Matches CheckoutRequestDto exactly — no payment method/card fields on the backend (simulated checkout). */
export function checkout(plano: PlanoTipo) {
  return api.post<Assinatura>('/subscriptions/checkout', { plano })
}

export function getAssinaturaAtual() {
  return api.get<Assinatura>('/subscriptions/me')
}
