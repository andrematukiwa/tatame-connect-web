import type { ComponentType } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/store/authStore'
import {
  BriefcaseIcon,
  HeartIcon,
  HomeIcon,
  MessageIcon,
  SearchIcon,
} from '@/components/icons'

interface Tab {
  to: string
  label: string
  icon: ComponentType<{ className?: string }>
}

export function BottomTabBar() {
  const tipo = useAuthStore((state) => state.usuario?.tipo)

  const tabs: Tab[] = [
    { to: '/app', label: 'Início', icon: HomeIcon },
    { to: '/app/buscar', label: tipo === 'ACADEMIA' ? 'Buscar' : 'Buscar', icon: SearchIcon },
    { to: '/app/vagas', label: tipo === 'ACADEMIA' ? 'Minhas vagas' : 'Vagas', icon: BriefcaseIcon },
    { to: '/app/mensagens', label: 'Mensagens', icon: MessageIcon },
    { to: '/app/favoritos', label: 'Favoritos', icon: HeartIcon },
  ]

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="flex items-stretch justify-between px-1">
        {tabs.map((tab) => (
          <li key={tab.to} className="flex-1">
            <NavLink
              to={tab.to}
              end={tab.to === '/app'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-1 px-2 py-2.5 text-[11px] font-medium text-text-faint transition-colors',
                  isActive && 'text-professor',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <tab.icon className={cn('h-5 w-5', isActive ? 'text-professor' : 'text-text-faint')} />
                  {tab.label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
