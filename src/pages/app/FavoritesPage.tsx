import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui'
import { listFavoritos, removerFavorito } from '@/api/favorites'
import { ApiError } from '@/api/client'

export function FavoritesPage() {
  const queryClient = useQueryClient()
  const favoritosQuery = useQuery({ queryKey: ['favoritos'], queryFn: listFavoritos })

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

      <div className="grid gap-3 sm:grid-cols-2">
        {favoritosQuery.data?.map((favorito) => (
          <Card key={favorito.id} className="flex items-center justify-between gap-3">
            <Link to={`/app/perfil/${favorito.alvoId}`} className="min-w-0 flex-1">
              <Badge tone={favorito.alvoTipo === 'PROFESSOR' ? 'professor' : 'academia'}>
                {favorito.alvoTipo === 'PROFESSOR' ? 'Professor' : 'Academia'}
              </Badge>
              <p className="mt-2 truncate text-sm text-text-muted">Ver perfil</p>
            </Link>
            <Button
              variant="ghost"
              context="neutral"
              onClick={() => removeMutation.mutate(favorito.id)}
              isLoading={removeMutation.isPending}
            >
              Remover
            </Button>
          </Card>
        ))}
      </div>
    </div>
  )
}
