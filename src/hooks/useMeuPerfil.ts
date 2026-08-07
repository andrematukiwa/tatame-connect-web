import { useQuery } from '@tanstack/react-query'
import { getMeuPerfilAcademia } from '@/api/academia'
import { getMeuPerfilProfessor } from '@/api/professor'
import { useAuthStore } from '@/store/authStore'
import type { AcademiaPerfil, ProfessorPerfil } from '@/types'

/**
 * Usuario (from /auth/login|register) has no `nome` — only email/tipo/plano.
 * The display name lives on the professor/academia profile instead, so
 * anywhere we need to greet the user or show an avatar we fetch their own
 * profile via GET /professores/me or GET /academias/me. Both DTOs have a
 * `nome` field, so callers can read `.nome` regardless of which one it is.
 */
export function useMeuPerfil() {
  const tipo = useAuthStore((state) => state.usuario?.tipo)

  return useQuery({
    queryKey: ['meu-perfil', tipo],
    queryFn: (): Promise<ProfessorPerfil | AcademiaPerfil> =>
      tipo === 'ACADEMIA' ? getMeuPerfilAcademia() : getMeuPerfilProfessor(),
    enabled: !!tipo,
    retry: false,
  })
}
