import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '@/components/Logo'
import { Avatar, Badge } from '@/components/ui'
import { NotificationsMenu } from './NotificationsMenu'
import { useAuthStore } from '@/store/authStore'
import { useMeuPerfil } from '@/hooks/useMeuPerfil'

export function TopBar() {
  const usuario = useAuthStore((state) => state.usuario)
  const navigate = useNavigate()
  const perfilQuery = useMeuPerfil()

  const premiumTone = usuario?.tipo === 'ACADEMIA' ? 'academia' : 'professor'
  const isPremium = usuario?.plano === 'PREMIUM_PROFESSOR' || usuario?.plano === 'PREMIUM_ACADEMIA'

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-surface/95 px-4 py-3 backdrop-blur">
      <Link to="/app">
        <Logo />
      </Link>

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
