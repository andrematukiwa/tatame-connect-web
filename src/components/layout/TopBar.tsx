import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '@/components/Logo'
import { Avatar, Badge } from '@/components/ui'
import { BellIcon } from '@/components/icons'
import { useAuthStore } from '@/store/authStore'

export function TopBar() {
  const usuario = useAuthStore((state) => state.usuario)
  const navigate = useNavigate()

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

        <button
          type="button"
          aria-label="Notificações"
          className="rounded-full p-2 text-text-muted hover:bg-surface-2 hover:text-text"
        >
          <BellIcon className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => navigate('/app/perfil/editar')}
          aria-label="Meu perfil"
        >
          <Avatar name={usuario?.nome ?? '?'} src={usuario?.avatarUrl} size="sm" />
        </button>
      </div>
    </header>
  )
}
