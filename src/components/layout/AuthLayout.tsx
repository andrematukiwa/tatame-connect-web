import { Link, Outlet } from 'react-router-dom'
import { Logo } from '@/components/Logo'

/** Shared shell for /entrar and /cadastro/* screens: centered card on the dark background. */
export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-bg px-4 py-10 text-text">
      <Link to="/" className="mb-8">
        <Logo />
      </Link>
      <div className="w-full max-w-xl">
        <Outlet />
      </div>
    </div>
  )
}
