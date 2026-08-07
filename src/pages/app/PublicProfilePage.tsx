import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Avatar, Badge, Button, Card, ErrorState, LoadingState } from '@/components/ui'
import { getProfessor } from '@/api/professor'
import { getAcademia } from '@/api/academia'
import { adicionarFavorito, listFavoritos, removerFavorito } from '@/api/favorites'
import { iniciarConversa } from '@/api/messages'
import { ApiError } from '@/api/client'
import { useAuthStore } from '@/store/authStore'
import { ESPECIALIDADE_LABELS, ESTRUTURA_LABELS, FAIXA_LABELS, TIPO_ESPACO_LABELS } from '@/lib/enums'

/**
 * Public profile for either a professor or an academia. The target type isn't
 * known from the URL alone, so we probe the professor endpoint first and fall
 * back to academia — swap for a single `/perfil/:id` endpoint once the
 * backend exposes one that returns `tipo` directly.
 *
 * `:id` here is the *profile* id (GET /professores/{id} / GET /academias/{id}
 * both look it up that way). Favoriting and messaging, however, key off the
 * *account* (user) id — see src/hooks/useResolvePerfil.ts — so those actions
 * use `data.userId`, not the route param.
 */
export function PublicProfilePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const usuario = useAuthStore((state) => state.usuario)
  const queryClient = useQueryClient()
  const [actionError, setActionError] = useState<string | null>(null)

  const profileQuery = useQuery({
    queryKey: ['perfil', id],
    queryFn: async () => {
      try {
        const professor = await getProfessor(id!)
        return { tipo: 'PROFESSOR' as const, data: professor }
      } catch {
        const academia = await getAcademia(id!)
        return { tipo: 'ACADEMIA' as const, data: academia }
      }
    },
    enabled: !!id,
  })

  const favoritosQuery = useQuery({ queryKey: ['favoritos'], queryFn: listFavoritos })

  const alvoUserId = profileQuery.data?.data.userId
  const favoritoAtual = favoritosQuery.data?.find((favorito) => favorito.alvoId === alvoUserId)

  const toggleFavorito = useMutation({
    mutationFn: async () => {
      if (!alvoUserId) return
      if (favoritoAtual) {
        await removerFavorito(alvoUserId)
      } else {
        await adicionarFavorito(alvoUserId)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favoritos'] }),
  })

  const startConversation = useMutation({
    mutationFn: () => iniciarConversa(alvoUserId!),
    onSuccess: (conversa) => navigate(`/app/mensagens/${conversa.id}`),
    onError: (error) => {
      setActionError(
        error instanceof ApiError ? error.message : 'Não foi possível iniciar a conversa. Tente novamente.',
      )
    },
  })

  if (profileQuery.isLoading) return <LoadingState />
  if (profileQuery.isError || !profileQuery.data) {
    return <ErrorState message="Não foi possível carregar este perfil." />
  }

  const { tipo, data } = profileQuery.data
  const accent = tipo === 'PROFESSOR' ? 'professor' : 'academia'
  const nome = data.nome
  const isOwnProfile = usuario?.id === data.userId

  return (
    <div className="flex flex-col gap-6">
      <Card accent={accent} className="flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
        <Avatar name={nome} size="lg" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h1 className="text-xl font-bold">{nome}</h1>
            {tipo === 'ACADEMIA' && data.verificado && <Badge tone="info">Verificado</Badge>}
          </div>
          <p className="text-sm text-text-muted">
            {data.bairro ? `${data.bairro}, ` : ''}
            {data.cidade}
          </p>
          {tipo === 'PROFESSOR' && (
            <p className="mt-1 text-sm text-text-muted">
              Faixa {FAIXA_LABELS[data.faixa]}
              {data.equipe ? ` · ${data.equipe}` : ''} · {data.anosExperiencia} anos de experiência
            </p>
          )}
          {tipo === 'ACADEMIA' && (
            <p className="mt-1 text-sm text-text-muted">{TIPO_ESPACO_LABELS[data.tipoEspaco]}</p>
          )}
        </div>

        {!isOwnProfile && (
          <div className="flex flex-col gap-2 sm:items-end">
            <Button
              variant="outline"
              context={accent}
              onClick={() => toggleFavorito.mutate()}
              isLoading={toggleFavorito.isPending}
            >
              {favoritoAtual ? 'Remover dos favoritos' : 'Favoritar'}
            </Button>
            <Button
              context={accent}
              isLoading={startConversation.isPending}
              onClick={() => startConversation.mutate()}
            >
              Enviar mensagem
            </Button>
            {actionError && <p className="max-w-xs text-xs text-professor">{actionError}</p>}
          </div>
        )}
      </Card>

      {tipo === 'PROFESSOR' ? (
        <Card>
          <h2 className="mb-2 text-lg font-semibold">Sobre</h2>
          <p className="text-sm text-text-muted">{data.bio || 'Sem biografia informada.'}</p>
          <h3 className="mb-2 mt-4 text-sm font-semibold">Especialidades</h3>
          <div className="flex flex-wrap gap-2">
            {data.especialidades.map((item) => (
              <Badge key={item} tone="neutral">
                {ESPECIALIDADE_LABELS[item]}
              </Badge>
            ))}
          </div>
          <p className="mt-4 text-sm">
            <span className="font-semibold">Valor pretendido:</span> R$ {data.valorPretendido}/mês
          </p>
        </Card>
      ) : (
        <Card>
          <h2 className="mb-2 text-lg font-semibold">Estrutura</h2>
          <div className="flex flex-wrap gap-2">
            {data.estrutura && data.estrutura.length > 0 ? (
              data.estrutura.map((item) => (
                <Badge key={item} tone="neutral">
                  {ESTRUTURA_LABELS[item]}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-text-muted">Nenhuma estrutura informada.</span>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
