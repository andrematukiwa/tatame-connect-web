import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui'
import { listFavoritos, removerFavorito } from '@/api/favorites'
import { ApiError } from '@/api/client'
import { useResolvePerfil } from '@/hooks/useResolvePerfil'

export function FavoritesPage() {
  const queryClient = useQueryClient()
  const favoritosQuery = useQuery({ queryKey: ['favoritos'], queryFn: listFavoritos })
  const { resolve, isLoading: resolvendoPerfis } = useResolvePerfil()

  const removeMutation = useMutation({
    mutationFn: removerFavorito,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favoritos'] }),
  })

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">Favoritos</h1>

      {favoritosQuery.isLoading && <LoadingState />}
      {favoritosQuery.isError && (
        <ErrorState
          message={
            favoritosQuery.error instanceof ApiError
              ? favoritosQuery.error.message
              : 'Não foi possível carregar seus favoritos.'
          }
        />
      )}
      {favoritosQuery.data && favoritosQuery.data.length === 0 && (
        <EmptyState
          title="Você ainda não favoritou ninguém"
          description="Favorite professores ou academias para encontrá-los rapidamente aqui."
        />
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
        {favoritosQuery.data?.map((favorito) => {
          const perfil = resolve(favorito.alvoId)
          const nome = perfil?.nome ?? (resolvendoPerfis ? 'Carregando…' : 'Usuário')
          const tone = perfil?.tipo === 'PROFESSOR' ? 'professor' : perfil?.tipo === 'ACADEMIA' ? 'academia' : 'neutral'

          return (
            <Card key={favorito.id} className="flex items-center justify-between gap-3">
              <Link
                to={perfil ? `/app/perfil/${perfil.id}` : '#'}
                className="min-w-0 flex-1"
              >
                <Badge tone={tone}>{perfil?.tipo === 'PROFESSOR' ? 'Professor' : perfil?.tipo === 'ACADEMIA' ? 'Academia' : '—'}</Badge>
                <p className="mt-2 truncate text-sm font-semibold text-text">{nome}</p>
              </Link>
              <Button
                variant="ghost"
                context="neutral"
                onClick={() => removeMutation.mutate(favorito.alvoId)}
                isLoading={removeMutation.isPending}
              >
                Remover
              </Button>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
