import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { searchAcademias } from '@/api/academia'
import { searchProfessores } from '@/api/professor'
import type { TipoConta } from '@/types'

/**
 * Vaga.academiaId, ConversationResponseDto.participanteAId/participanteBId and
 * FavoriteResponseDto.alvoId are all account (user) ids — see
 * CurrentUserIdArgumentResolver on the backend, which always resolves
 * `@CurrentUserId` from the JWT subject (the row in the `users` table), never
 * from ProfessorProfileEntity/AcademiaProfileEntity's own (separately
 * generated) primary key. ConversationServiceImpl.getMine() only works
 * because both sides are stored as user ids — if participanteBId were a
 * profile id, the other participant could never see their own conversation.
 *
 * The backend has no "get profile by user id" endpoint for *other* users
 * (only GET /professores/{id} / GET /academias/{id}, which look up by the
 * profile's own id, and GET .../me which is scoped to the caller's token).
 * So to show a name for one of these opaque user ids we page through the
 * public search endpoints and match client-side. Good enough for the small
 * seed dataset this app runs against; a real "profile by user id" endpoint
 * would be needed to make this scale.
 */
const INDEX_PAGE_SIZE = 200

export interface PerfilResumo {
  tipo: TipoConta
  id: string
  userId: string
  nome: string
}

export function useProfessoresIndex() {
  return useQuery({
    queryKey: ['professores-index'],
    queryFn: () => searchProfessores({ size: INDEX_PAGE_SIZE }),
    staleTime: 60_000,
  })
}

export function useAcademiasIndex() {
  return useQuery({
    queryKey: ['academias-index'],
    queryFn: () => searchAcademias({ size: INDEX_PAGE_SIZE }),
    staleTime: 60_000,
  })
}

/** Resolves an arbitrary account (user) id to the professor/academia profile that owns it. */
export function useResolvePerfil() {
  const professoresQuery = useProfessoresIndex()
  const academiasQuery = useAcademiasIndex()

  const index = useMemo(() => {
    const map = new Map<string, PerfilResumo>()
    professoresQuery.data?.content.forEach((professor) => {
      map.set(professor.userId, {
        tipo: 'PROFESSOR',
        id: professor.id,
        userId: professor.userId,
        nome: professor.nome,
      })
    })
    academiasQuery.data?.content.forEach((academia) => {
      map.set(academia.userId, {
        tipo: 'ACADEMIA',
        id: academia.id,
        userId: academia.userId,
        nome: academia.nome,
      })
    })
    return map
  }, [professoresQuery.data, academiasQuery.data])

  return {
    resolve: (userId: string): PerfilResumo | undefined => index.get(userId),
    isLoading: professoresQuery.isLoading || academiasQuery.isLoading,
  }
}

/** Narrower helper for the vaga → academia dona lookup (vaga.academiaId is the academia's user id). */
export function useAcademiaByUserId(userId: string | undefined) {
  const query = useAcademiasIndex()
  const academia = userId ? query.data?.content.find((item) => item.userId === userId) : undefined
  return { data: academia, isLoading: query.isLoading, isError: query.isError }
}
