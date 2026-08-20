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
    // Spec section F: sticky sidebar (photo, key stats, availability/price, action buttons) next to
    // a main column (bio/gallery/certificates/reviews in this doc — this app only has bio +
    // specialties/estrutura for those blocks, see the per-field comments below).
    <div className="lg:grid lg:grid-cols-[340px_1fr] lg:items-start lg:gap-8">
      <div className="lg:sticky lg:top-[88px]">
        <Card accent={accent} className="flex flex-col items-center gap-3 p-6 text-center">
          <Avatar name={nome} size="lg" />
          <div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <h1 className="text-xl font-bold">{nome}</h1>
              {tipo === 'ACADEMIA' && data.verificado && <Badge tone="info">Verificado</Badge>}
            </div>
            <p className="text-sm text-text-muted">
              {data.bairro ? `${data.bairro}, ` : ''}
              {data.cidade}
            </p>
          </div>

          {tipo === 'PROFESSOR' && (
            <div className="w-full border-t border-border pt-3 text-sm text-text-muted">
              <p>Faixa {FAIXA_LABELS[data.faixa]}</p>
              {data.equipe && <p>{data.equipe}</p>}
              <p>{data.anosExperiencia} anos de experiência</p>
              <p className="mt-1 font-semibold text-professor">R$ {data.valorPretendido}/mês</p>
            </div>
          )}
          {tipo === 'ACADEMIA' && (
            <div className="w-full border-t border-border pt-3 text-sm text-text-muted">
              <p>{TIPO_ESPACO_LABELS[data.tipoEspaco]}</p>
            </div>
          )}

          {!isOwnProfile && (
            <div className="flex w-full flex-col gap-2 pt-2">
              <Button
                context={accent}
                fullWidth
                isLoading={startConversation.isPending}
                onClick={() => startConversation.mutate()}
              >
                Enviar mensagem
              </Button>
              <Button
                variant="outline"
                context={accent}
                fullWidth
                onClick={() => toggleFavorito.mutate()}
                isLoading={toggleFavorito.isPending}
              >
                {favoritoAtual ? 'Remover dos favoritos' : 'Favoritar'}
              </Button>
              {actionError && <p className="text-xs text-professor">{actionError}</p>}
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 lg:mt-0">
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
    </div>
  )
}
