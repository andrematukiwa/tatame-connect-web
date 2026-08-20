import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/store/authStore'
import { getNavItems } from './navItems'

export function BottomTabBar() {
  const tipo = useAuthStore((state) => state.usuario?.tipo)
  const tabs = getNavItems(tipo)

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
