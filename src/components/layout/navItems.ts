import type { ComponentType, CSSProperties } from 'react'
import type { TipoConta } from '@/types'
import { BriefcaseIcon, HeartIcon, HomeIcon, MessageIcon, SearchIcon } from '@/components/icons'

export interface NavItem {
  to: string
  label: string
  icon: ComponentType<{ className?: string; style?: CSSProperties }>
}

/** Shared between BottomTabBar (mobile) and Sidebar (desktop, >=1024px) so both navs stay in sync. */
export function getNavItems(tipo: TipoConta | undefined): NavItem[] {
  return [
    { to: '/app', label: 'Início', icon: HomeIcon },
    { to: '/app/buscar', label: 'Buscar', icon: SearchIcon },
    { to: '/app/vagas', label: tipo === 'ACADEMIA' ? 'Minhas vagas' : 'Vagas', icon: BriefcaseIcon },
    { to: '/app/mensagens', label: 'Mensagens', icon: MessageIcon },
    { to: '/app/favoritos', label: 'Favoritos', icon: HeartIcon },
  ]
}
