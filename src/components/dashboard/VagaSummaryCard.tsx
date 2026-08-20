import { Link } from 'react-router-dom'
import { Badge, Button, Card } from '@/components/ui'
import { FAIXA_LABELS } from '@/lib/enums'
import type { Vaga } from '@/types'

/**
 * Spec section I ("Painel da vaga") folded into the academia dashboard (section B) instead of
 * living as its own screen — see the doc's rationale: it's a *state* of the dashboard, not a
 * separate page, so nothing gets hidden and no extra navigation is introduced.
 */
export function VagaSummaryCard({ vaga }: { vaga: Vaga }) {
  return (
    <Card accent="academia" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <Badge tone={vaga.status === 'ABERTA' ? 'success' : 'neutral'}>
            {vaga.status === 'ABERTA' ? 'Vaga publicada' : 'Vaga fechada'}
          </Badge>
        </div>
        <p className="mt-2 text-sm text-text-muted">
          Faixa mín. {FAIXA_LABELS[vaga.faixaMinima]} · {vaga.experienciaMinima}+ anos ·{' '}
          <span className="font-semibold text-academia">R$ {vaga.valorOferecido}/mês</span>
        </p>
        {vaga.horarios && <p className="mt-1 text-xs text-text-faint">{vaga.horarios}</p>}
      </div>
      <Link to={`/app/vagas/${vaga.id}`} className="shrink-0">
        <Button variant="outline" context="academia">
          Editar vaga
        </Button>
      </Link>
    </Card>
  )
}
