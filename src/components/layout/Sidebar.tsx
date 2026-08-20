import { NavLink, Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/store/authStore'
import { Logo } from '@/components/Logo'
import { getNavItems } from './navItems'

/**
 * Desktop-only (>=1024px) replacement chrome for the BottomTabBar — see the
 * "Princípios de conversão" section of the desktop UX spec. Mouse users don't
 * need a thumb-reachable bottom bar, and a sidebar can stay visible while the
 * page scrolls and fit a label next to each icon.
 *
 * Below 1024px this renders nothing (`hidden lg:flex`) — the BottomTabBar
 * keeps covering that range exactly as before.
 */
export function Sidebar() {
  const tipo = useAuthStore((state) => state.usuario?.tipo)
  const items = getNavItems(tipo)
  const accent = tipo === 'ACADEMIA' ? 'var(--academia)' : 'var(--professor)'

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-surface lg:flex">
      <Link to="/app" className="flex items-center px-6 py-6">
        <Logo />
      </Link>

      <nav className="flex-1 px-3">
        <ul className="flex flex-col gap-1">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/app'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text-muted transition-colors hover:bg-surface-2 hover:text-text',
                    isActive && 'bg-surface-2 text-text',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className="h-5 w-5 shrink-0"
                      style={{ color: isActive ? accent : undefined }}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="px-6 py-5 text-xs text-text-faint">
        <p>Tatame Connect</p>
      </div>
    </aside>
  )
}
