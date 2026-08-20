import { Link } from 'react-router-dom'
import { Card, Button } from '@/components/ui'
import type { TipoConta } from '@/types'

/** Desktop dashboard sidebar card (spec section B) — mirrors the Plans page pitch for whichever account type is logged in. */
export function UpsellCard({ tipo }: { tipo: TipoConta | undefined }) {
  const accent = tipo === 'ACADEMIA' ? 'academia' : 'professor'
  const recurso =
    tipo === 'ACADEMIA' ? 'Destaque suas vagas nas buscas dos professores.' : 'Apareça primeiro nas buscas das academias.'

  return (
    <Card accent={accent} className="flex flex-col gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-text-faint">Premium</p>
        <h2 className="mt-1 text-base font-bold">Mais visibilidade, mais oportunidades</h2>
        <p className="mt-1 text-sm text-text-muted">{recurso}</p>
      </div>
      <Link to="/app/planos">
        <Button context={accent} fullWidth>
          Fazer upgrade
        </Button>
      </Link>
    </Card>
  )
}
