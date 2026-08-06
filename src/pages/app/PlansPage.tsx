import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Badge, Button, Card, ErrorState, LoadingState } from '@/components/ui'
import { CheckIcon } from '@/components/icons'
import { listPlanos } from '@/api/subscriptions'
import { useAuthStore } from '@/store/authStore'
import type { Plano, PlanoTipo } from '@/types'
import { ApiError } from '@/api/client'

const FALLBACK_PLANOS: Plano[] = [
  {
    id: 'GRATUITO',
    nome: 'Gratuito',
    precoMensal: 0,
    recursos: ['Perfil público', 'Até 3 conversas novas por mês', 'Busca com filtros básicos'],
  },
  {
    id: 'PREMIUM_PROFESSOR',
    nome: 'Premium Professor',
    precoMensal: 39.9,
    recursos: [
      'Conversas novas ilimitadas',
      'Destaque nas buscas das academias',
      'Selo "Professor Premium"',
      'Estatísticas de visualizações do perfil',
    ],
  },
  {
    id: 'PREMIUM_ACADEMIA',
    nome: 'Premium Academia',
    precoMensal: 59.9,
    recursos: [
      'Conversas novas ilimitadas',
      'Vagas em destaque',
      'Selo "Academia Premium"',
      'Estatísticas de candidaturas',
    ],
  },
]

export function PlansPage() {
  const navigate = useNavigate()
  const usuario = useAuthStore((state) => state.usuario)
  const planosQuery = useQuery({ queryKey: ['planos'], queryFn: listPlanos, retry: false })

  const planos = planosQuery.data ?? FALLBACK_PLANOS

  function accentFor(id: PlanoTipo) {
    if (id === 'PREMIUM_ACADEMIA') return 'academia'
    if (id === 'PREMIUM_PROFESSOR') return 'professor'
    return 'neutral' as const
  }

  return (
    <div>
      <h1 className="mb-2 text-xl font-bold">Planos</h1>
      <p className="mb-6 text-sm text-text-muted">
        Escolha o plano ideal para o seu perfil de {usuario?.tipo === 'ACADEMIA' ? 'academia' : 'professor'}.
      </p>

      {planosQuery.isLoading && <LoadingState />}
      {planosQuery.isError && (
        <ErrorState
          message={
            planosQuery.error instanceof ApiError
              ? planosQuery.error.message
              : 'Não foi possível carregar os planos do servidor — mostrando valores padrão.'
          }
        />
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {planos.map((plano) => {
          const accent = accentFor(plano.id)
          const isCurrentPlan = usuario?.plano === plano.id
          return (
            <Card key={plano.id} accent={accent === 'neutral' ? 'none' : accent} className="flex flex-col gap-4 p-5">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <h2 className="text-lg font-bold">{plano.nome}</h2>
                  {isCurrentPlan && <Badge tone="neutral">Plano atual</Badge>}
                </div>
                <p className="text-2xl font-bold">
                  {plano.precoMensal === 0 ? 'Grátis' : `R$ ${plano.precoMensal.toFixed(2)}`}
                  {plano.precoMensal > 0 && <span className="text-sm font-normal text-text-muted">/mês</span>}
                </p>
              </div>

              <ul className="flex flex-1 flex-col gap-2 text-sm text-text-muted">
                {plano.recursos.map((recurso) => (
                  <li key={recurso} className="flex items-start gap-2">
                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    {recurso}
                  </li>
                ))}
              </ul>

              <Button
                variant={isCurrentPlan ? 'outline' : 'primary'}
                context={accent === 'neutral' ? 'professor' : accent}
                disabled={isCurrentPlan || plano.id === 'GRATUITO'}
                onClick={() => navigate('/app/checkout', { state: { planoId: plano.id } })}
              >
                {isCurrentPlan ? 'Plano atual' : plano.id === 'GRATUITO' ? 'Plano padrão' : 'Assinar'}
              </Button>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
