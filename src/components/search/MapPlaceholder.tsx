import { MapPinIcon } from '@/components/icons'

/**
 * Spec section J ("Busca, filtros & mapa") explicitly scopes this as layout-only: "se não existir
 * ainda um componente de mapa no projeto, pode usar um placeholder visual — não é escopo criar
 * integração de mapa real agora". There's no map library in this project yet, so this is a static
 * stand-in that reserves the column and communicates what would live there.
 */
export function MapPlaceholder({ count }: { count: number }) {
  return (
    <div className="relative flex h-full min-h-[320px] flex-col items-center justify-center overflow-hidden rounded-card border border-border bg-surface-2 text-center">
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />
      <MapPinIcon className="relative h-8 w-8 text-professor" />
      <p className="relative mt-3 max-w-[220px] text-sm font-semibold text-text">Prévia do mapa</p>
      <p className="relative mt-1 max-w-[240px] text-xs text-text-muted">
        {count > 0
          ? `${count} resultado(s) apareceriam aqui como pinos, sincronizados com a lista ao lado.`
          : 'Os resultados apareceriam aqui como pinos no mapa.'}
      </p>
    </div>
  )
}
