import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Card, Input, Select, Badge } from '@/components/ui'
import { checkout } from '@/api/subscriptions'
import type { PlanoTipo } from '@/types'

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

export function CheckoutPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const planoId = (location.state as { planoId?: PlanoTipo } | null)?.planoId ?? 'PREMIUM_PROFESSOR'
  const [confirmed, setConfirmed] = useState(false)

  const { register, handleSubmit, watch } = useForm<CheckoutData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { metodoPagamento: 'CARTAO' },
  })

  const metodo = watch('metodoPagamento')

  const mutation = useMutation({
    mutationFn: (data: CheckoutData) =>
      checkout({
        planoId,
        metodoPagamento: data.metodoPagamento,
        cartao:
          data.metodoPagamento === 'CARTAO'
            ? {
                numero: data.numero ?? '',
                nome: data.nome ?? '',
                validade: data.validade ?? '',
                cvv: data.cvv ?? '',
              }
            : undefined,
      }),
    onSuccess: () => setConfirmed(true),
  })

  if (confirmed) {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <h1 className="mb-2 text-xl font-bold">Assinatura confirmada</h1>
        <p className="mb-6 text-sm text-text-muted">
          Seu plano {PLANO_LABELS[planoId]} foi ativado (checkout simulado, sem cobrança real).
        </p>
        <Button context="professor" onClick={() => navigate('/app')}>
          Ir para o painel
        </Button>
      </Card>
    )
  }

  return (
    <Card className="mx-auto max-w-md p-6 sm:p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold">Checkout</h1>
        <Badge tone="neutral" className="mt-2">
          Plano selecionado: {PLANO_LABELS[planoId]}
        </Badge>
        <p className="mt-2 text-xs text-text-faint">
          Ambiente de demonstração — nenhum gateway de pagamento real está conectado.
        </p>
      </div>

      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((data) => mutation.mutate(data))}
      >
        <Select
          label="Método de pagamento"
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

        <Button type="submit" context="professor" fullWidth isLoading={mutation.isPending}>
          Confirmar assinatura
        </Button>
      </form>
    </Card>
  )
}
