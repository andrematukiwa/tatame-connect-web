import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '@/components/Logo'
import { Avatar, Badge } from '@/components/ui'
import { SearchIcon } from '@/components/icons'
import { NotificationsMenu } from './NotificationsMenu'
import { useAuthStore } from '@/store/authStore'
import { useMeuPerfil } from '@/hooks/useMeuPerfil'

export function TopBar() {
  const usuario = useAuthStore((state) => state.usuario)
  const navigate = useNavigate()
  const perfilQuery = useMeuPerfil()
  const [quickSearch, setQuickSearch] = useState('')

  const premiumTone = usuario?.tipo === 'ACADEMIA' ? 'academia' : 'professor'
  const isPremium = usuario?.plano === 'PREMIUM_PROFESSOR' || usuario?.plano === 'PREMIUM_ACADEMIA'

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-border bg-surface/95 px-4 py-3 backdrop-blur">
      <Link to="/app" className="lg:hidden">
        <Logo />
      </Link>

      {/* Desktop-only quick search (sidebar replaces the logo slot here — see spec section B). */}
      <form
        className="hidden max-w-sm flex-1 lg:flex"
        onSubmit={(event) => {
          event.preventDefault()
          // SearchPage only knows how to filter by `cidade` today — see
          // ProfessorSearchParams/AcademiaSearchParams — so that's what a
          // quick-search term maps onto.
          navigate('/app/buscar', { state: quickSearch ? { cidade: quickSearch } : undefined })
        }}
      >
        <label className="relative w-full">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-faint" />
          <input
            type="search"
            value={quickSearch}
            onChange={(event) => setQuickSearch(event.target.value)}
            placeholder="Buscar..."
            className="w-full rounded-lg border border-border bg-surface-2 py-2 pl-9 pr-3 text-sm text-text placeholder:text-text-faint focus:outline-none focus:ring-2 focus:ring-info/50 focus:border-info"
          />
        </label>
      </form>

      <div className="flex items-center gap-3">
        {isPremium && (
          <Badge tone={premiumTone} className="hidden sm:inline-flex">
            {usuario?.tipo === 'ACADEMIA' ? 'Academia Premium' : 'Professor Premium'}
          </Badge>
        )}

        <NotificationsMenu />

        <button
          type="button"
          onClick={() => navigate('/app/perfil/editar')}
          aria-label="Meu perfil"
        >
          <Avatar name={perfilQuery.data?.nome ?? usuario?.email ?? '?'} size="sm" />
        </button>
      </div>
    </header>
  )
}
