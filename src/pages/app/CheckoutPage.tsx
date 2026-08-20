import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Card, Input, Select, Badge } from '@/components/ui'
import { checkout } from '@/api/subscriptions'
import { useAuthStore } from '@/store/authStore'
import { ApiError } from '@/api/client'
import type { PlanoTipo } from '@/types'

// The card/Pix/boleto fields below are purely a simulated-checkout UI —
// POST /subscriptions/checkout only accepts `{ plano }`, there's no real
// payment gateway wired up on the backend.
const checkoutSchema = z.object({
  metodoPagamento: z.enum(['CARTAO', 'PIX', 'BOLETO']),
  numero: z.string().optional(),
  nome: z.string().optional(),
  validade: z.string().optional(),
  cvv: z.string().optional(),
})

type CheckoutData = z.infer<typeof checkoutSchema>

const PLANO_LABELS: Record<PlanoTipo, string> = {
  GRATUITO: 'Gratuito',
  PREMIUM_PROFESSOR: 'Premium Professor',
  PREMIUM_ACADEMIA: 'Premium Academia',
}

// Mirrors the PLANOS catalog in PlansPage.tsx — kept as a small local map here since there's no
// GET /plans endpoint to fetch pricing from (see PlansPage's comment on this).
const PLANO_PRECOS: Record<PlanoTipo, number> = {
  GRATUITO: 0,
  PREMIUM_PROFESSOR: 39.9,
  PREMIUM_ACADEMIA: 59.9,
}

export function CheckoutPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const setSession = useAuthStore((state) => state.setSession)
  const usuario = useAuthStore((state) => state.usuario)
  const token = useAuthStore((state) => state.token)
  const plano = (location.state as { plano?: PlanoTipo } | null)?.plano ?? 'PREMIUM_PROFESSOR'
  const [confirmed, setConfirmed] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const { register, handleSubmit, watch } = useForm<CheckoutData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { metodoPagamento: 'CARTAO' },
  })

  const metodo = watch('metodoPagamento')

  const mutation = useMutation({
    mutationFn: () => checkout(plano),
    onSuccess: (assinatura) => {
      if (usuario && token) {
        setSession(token, { ...usuario, plano: assinatura.plano })
      }
      setConfirmed(true)
    },
    onError: (error) => {
      setServerError(
        error instanceof ApiError ? error.message : 'Não foi possível confirmar a assinatura. Tente novamente.',
      )
    },
  })

  if (confirmed) {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <h1 className="mb-2 text-xl font-bold">Assinatura confirmada</h1>
        <p className="mb-6 text-sm text-text-muted">
          Seu plano {PLANO_LABELS[plano]} foi ativado (checkout simulado, sem cobrança real).
        </p>
        <Button context="professor" onClick={() => navigate('/app')}>
          Ir para o painel
        </Button>
      </Card>
    )
  }

  const preco = PLANO_PRECOS[plano]

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 text-xl font-bold">Checkout</h1>

      {/* Spec section D: 2-column checkout — form on the left, order summary sticky on the right so
          the total stays visible while filling in payment details (same pattern as the plans grid). */}
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr] lg:items-start">
        <Card className="p-6 sm:p-8">
          <p className="mb-4 text-xs text-text-faint">
            Ambiente de demonstração — nenhum gateway de pagamento real está conectado.
          </p>

          <form
            id="checkout-form"
            className="flex flex-col gap-4"
            onSubmit={handleSubmit(() => {
              setServerError(null)
              mutation.mutate()
            })}
          >
            <Select
              label="Forma de pagamento"
              options={[
                { value: 'CARTAO', label: 'Cartão de crédito' },
                { value: 'PIX', label: 'Pix' },
                { value: 'BOLETO', label: 'Boleto' },
              ]}
              {...register('metodoPagamento')}
            />

            {metodo === 'CARTAO' && (
              <>
                <Input label="Número do cartão" placeholder="0000 0000 0000 0000" {...register('numero')} />
                <Input label="Nome impresso no cartão" {...register('nome')} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Validade" placeholder="MM/AA" {...register('validade')} />
                  <Input label="CVV" placeholder="123" {...register('cvv')} />
                </div>
              </>
            )}

            {metodo === 'PIX' && (
              <p className="rounded-lg border border-border bg-surface-2 px-3.5 py-6 text-center text-sm text-text-muted">
                Um QR Code Pix simulado seria exibido aqui.
              </p>
            )}

            {metodo === 'BOLETO' && (
              <p className="rounded-lg border border-border bg-surface-2 px-3.5 py-6 text-center text-sm text-text-muted">
                Um boleto simulado seria gerado aqui.
              </p>
            )}

            {serverError && <p className="text-sm text-professor">{serverError}</p>}

            <Button type="submit" context="professor" fullWidth isLoading={mutation.isPending}>
              Assinar e pagar
            </Button>
          </form>
        </Card>

        <Card className="flex flex-col gap-3 lg:sticky lg:top-[88px]">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-faint">Resumo</p>
          <div className="flex items-center justify-between">
            <span className="font-semibold">{PLANO_LABELS[plano]}</span>
            <Badge tone="neutral">Mensal</Badge>
          </div>
          <p className="text-sm text-text-muted">
            {preco === 0 ? 'Grátis' : `R$ ${preco.toFixed(2)}/mês`}
          </p>
          <div className="flex items-center justify-between border-t border-border pt-3">
            <span className="text-sm text-text-muted">Total</span>
            <span className="text-lg font-bold">{preco === 0 ? 'R$ 0,00' : `R$ ${preco.toFixed(2)}`}</span>
          </div>
          <Button type="submit" form="checkout-form" context="professor" fullWidth isLoading={mutation.isPending}>
            Assinar e pagar
          </Button>
        </Card>
      </div>
    </div>
  )
}
