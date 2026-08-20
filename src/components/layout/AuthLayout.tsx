import { Link, Outlet } from 'react-router-dom'
import { Logo } from '@/components/Logo'

/**
 * Shared shell for /entrar and /cadastro/* screens. Login and the profile-type
 * picker stay a narrow centered card at any width (they constrain their own
 * width below, see LoginPage/SignupChoicePage) — but the signup wizards (spec
 * section C) need the extra room for their 60/40 form+preview split at
 * >=1024px, so this outer container itself just grows and lets each page
 * decide how much of it to use.
 */
export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-bg px-4 py-10 text-text">
      <Link to="/" className="mb-8">
        <Logo />
      </Link>
      <div className="w-full max-w-xl lg:max-w-6xl">
        <Outlet />
      </div>
    </div>
  )
}
