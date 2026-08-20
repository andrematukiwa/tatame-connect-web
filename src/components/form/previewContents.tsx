import { Avatar, Badge } from '@/components/ui'
import { ESPECIALIDADE_LABELS, ESTRUTURA_LABELS, FAIXA_LABELS, TIPO_ESPACO_LABELS } from '@/lib/enums'
import type { Especialidade, Estrutura, Faixa, TipoEspaco } from '@/types'

/**
 * Preview content fed by react-hook-form's `watch()` — used inside
 * LivePreviewCard for both the signup wizards (spec section C) and the edit
 * profile screen (spec section E), which reuses the same skeleton.
 */

export interface ProfessorPreviewProps {
  nome?: string
  faixa?: Faixa
  cidade?: string
  bairro?: string
  equipe?: string
  bio?: string
  especialidades?: Especialidade[]
  valorPretendido?: number
}

export function ProfessorProfilePreview({
  nome,
  faixa,
  cidade,
  bairro,
  equipe,
  bio,
  especialidades,
  valorPretendido,
}: ProfessorPreviewProps) {
  const localidade = [bairro, cidade].filter(Boolean).join(', ')

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Avatar name={nome || '?'} />
        <div className="min-w-0">
          <p className="truncate font-semibold text-text">{nome || 'Seu nome'}</p>
          <p className="truncate text-xs text-text-muted">
            {faixa ? `Faixa ${FAIXA_LABELS[faixa]}` : 'Faixa'}
            {equipe ? ` · ${equipe}` : ''}
          </p>
          {localidade && <p className="truncate text-xs text-text-faint">{localidade}</p>}
        </div>
      </div>

      {bio && <p className="text-sm italic text-text-muted">&ldquo;{bio}&rdquo;</p>}

      {!!especialidades?.length && (
        <div className="flex flex-wrap gap-1.5">
          {especialidades.map((item) => (
            <Badge key={item} tone="neutral">
              {ESPECIALIDADE_LABELS[item]}
            </Badge>
          ))}
        </div>
      )}

      {typeof valorPretendido === 'number' && valorPretendido > 0 && (
        <p className="text-sm font-semibold text-professor">R$ {valorPretendido}/mês</p>
      )}
    </div>
  )
}

export interface AcademiaPreviewProps {
  nome?: string
  tipoEspaco?: TipoEspaco
  cidade?: string
  bairro?: string
  estrutura?: Estrutura[]
}

export function AcademiaProfilePreview({ nome, tipoEspaco, cidade, bairro, estrutura }: AcademiaPreviewProps) {
  const localidade = [bairro, cidade].filter(Boolean).join(', ')

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Avatar name={nome || '?'} />
        <div className="min-w-0">
          <p className="truncate font-semibold text-text">{nome || 'Nome da academia'}</p>
          <p className="truncate text-xs text-text-muted">{tipoEspaco ? TIPO_ESPACO_LABELS[tipoEspaco] : 'Tipo de espaço'}</p>
          {localidade && <p className="truncate text-xs text-text-faint">{localidade}</p>}
        </div>
      </div>

      {!!estrutura?.length && (
        <div className="flex flex-wrap gap-1.5">
          {estrutura.map((item) => (
            <Badge key={item} tone="neutral">
              {ESTRUTURA_LABELS[item]}
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}

export interface VagaPreviewProps {
  faixaMinima?: Faixa
  especialidades?: Especialidade[]
  experienciaMinima?: number
  valorOferecido?: number
  horarios?: string
}

/** The vaga half of the academia wizard's preview (spec: "mostra como o card de vaga vai aparecer pros professores"). */
export function VagaPreview({ faixaMinima, especialidades, experienciaMinima, valorOferecido, horarios }: VagaPreviewProps) {
  return (
    <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-text-faint">Vaga publicada</p>
      <p className="text-sm text-text-muted">
        {faixaMinima ? `Faixa mín. ${FAIXA_LABELS[faixaMinima]}` : 'Faixa mínima'}
        {typeof experienciaMinima === 'number' ? ` · ${experienciaMinima}+ anos` : ''}
      </p>
      {!!especialidades?.length && (
        <div className="flex flex-wrap gap-1.5">
          {especialidades.map((item) => (
            <Badge key={item} tone="academia">
              {ESPECIALIDADE_LABELS[item]}
            </Badge>
          ))}
        </div>
      )}
      {typeof valorOferecido === 'number' && valorOferecido > 0 && (
        <p className="text-sm font-semibold text-academia">R$ {valorOferecido}/mês</p>
      )}
      {horarios && <p className="text-xs text-text-faint">{horarios}</p>}
    </div>
  )
}
