import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Usuario } from '@/types'

interface AuthState {
  token: string | null
  usuario: Usuario | null
  isAuthenticated: boolean
  setSession: (token: string, usuario: Usuario) => void
  updateUsuario: (usuario: Partial<Usuario>) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      usuario: null,
      isAuthenticated: false,
      setSession: (token, usuario) => set({ token, usuario, isAuthenticated: true }),
      updateUsuario: (partial) => {
        const atual = get().usuario
        if (!atual) return
        set({ usuario: { ...atual, ...partial } })
      },
      logout: () => set({ token: null, usuario: null, isAuthenticated: false }),
    }),
    {
      name: 'tatame-auth',
    },
  ),
)

/** Non-hook accessor for use outside React components (e.g. the API client). */
export function getAuthToken(): string | null {
  return useAuthStore.getState().token
}
