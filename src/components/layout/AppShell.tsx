import { Navigate, Outlet } from 'react-router-dom'
import { TopBar } from './TopBar'
import { BottomTabBar } from './BottomTabBar'
import { Sidebar } from './Sidebar'
import { useAuthStore } from '@/store/authStore'

/**
 * Wraps every /app/* route: requires an authenticated session and renders the
 * shell chrome. Below 1024px this is unchanged from before (TopBar + stacked
 * page + BottomTabBar). At >=1024px a fixed Sidebar replaces the bottom tab
 * bar (which hides itself via its own `md:hidden`) and the content column
 * gets more breathing room for the desktop grid layouts.
 */
export function AppShell() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  if (!isAuthenticated) {
    return <Navigate to="/entrar" replace />
  }

  return (
    <div className="min-h-screen bg-bg text-text lg:flex">
      <Sidebar />
      <div className="min-w-0 lg:flex-1">
        <TopBar />
        <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6 md:pb-10 lg:max-w-none lg:px-8 lg:pb-10 lg:pt-8">
          <Outlet />
        </main>
      </div>
      <BottomTabBar />
    </div>
  )
}
