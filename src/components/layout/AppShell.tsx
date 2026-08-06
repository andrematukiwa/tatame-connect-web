import { Navigate, Outlet } from 'react-router-dom'
import { TopBar } from './TopBar'
import { BottomTabBar } from './BottomTabBar'
import { useAuthStore } from '@/store/authStore'

/** Wraps every /app/* route: requires an authenticated session and renders the shell chrome. */
export function AppShell() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  if (!isAuthenticated) {
    return <Navigate to="/entrar" replace />
  }

  return (
    <div className="min-h-screen bg-bg text-text">
      <TopBar />
      <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6 md:pb-10">
        <Outlet />
      </main>
      <BottomTabBar />
    </div>
  )
}
