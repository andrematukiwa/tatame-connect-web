import { useParams, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Avatar, Badge, Button, Card, ErrorState, LoadingState } from '@/components/ui'
import { getProfessor } from '@/api/professor'
import { getAcademia } from '@/api/academia'
import { adicionarFavorito, listFavoritos, removerFavorito } from '@/api/favorites'
import { iniciarConversa, getUsoMensal } from '@/api/messages'
import { useAuthStore } from '@/store/authStore'

/**
 * Public profile for either a professor or an academia. The target type isn't
 * known from the URL alone, so we probe the professor endpoint first and fall
 * back to academia — swap for a single `/perfil/:id` endpoint once the
 * backend exposes one that returns `tipo` directly.
 */
export function PublicProfilePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const usuario = useAuthStore((state) => state.usuario)
  const queryClient = useQueryClient()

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
  const usoQuery = useQuery({ queryKey: ['uso-mensal'], queryFn: getUsoMensal })

  const favoritoAtual = favoritosQuery.data?.find((favorito) => favorito.alvoId === id)

  const toggleFavorito = useMutation({
    mutationFn: async () => {
      if (favoritoAtual) {
        await removerFavorito(favoritoAtual.id)
      } else if (profileQuery.data) {
        await adicionarFavorito(id!, profileQuery.data.tipo)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favoritos'] }),
  })

  const startConversation = useMutation({
    mutationFn: (texto: string) => iniciarConversa(id!, texto),
    onSuccess: (conversa) => navigate(`/app/mensagens/${conversa.id}`),
  })

  if (profileQuery.isLoading) return <LoadingState />
  if (profileQuery.isError || !profileQuery.data) {
    return <ErrorState message="Não foi possível carregar este perfil." />
  }

  const { tipo, data } = profileQuery.data
  const accent = tipo === 'PROFESSOR' ? 'professor' : 'academia'
  const nome = tipo === 'PROFESSOR' ? data.nome : data.nomeFantasia
  const atLimit = usoQuery.data ? usoQuery.data.conversasIniciadas >= usoQuery.data.limiteConversas : false
  const isOwnProfile = usuario?.id === data.usuarioId

  return (
    <div className="flex flex-col gap-6">
      <Card accent={accent} className="flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
        <Avatar name={nome} src={data.avatarUrl} size="lg" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h1 className="text-xl font-bold">{nome}</h1>
            {data.verificado && <Badge tone="info">Verificado</Badge>}
            {data.premium && (
              <Badge tone={accent}>{tipo === 'PROFESSOR' ? 'Professor Premium' : 'Academia Premium'}</Badge>
            )}
          </div>
          <p className="text-sm text-text-muted">
            {data.bairro}, {data.cidade}
          </p>
          {tipo === 'PROFESSOR' && (
            <p className="mt-1 text-sm text-text-muted">
              Faixa {data.faixa} · {data.equipe} · {data.anosExperiencia} anos de experiência
            </p>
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
              disabled={atLimit}
              isLoading={startConversation.isPending}
              onClick={() => startConversation.mutate(`Olá ${nome}, vi seu perfil no Tatame Connect!`)}
            >
              Enviar mensagem
            </Button>
            {atLimit && (
              <p className="max-w-xs text-xs text-professor">
                Você atingiu o limite de 3 conversas novas este mês no plano Gratuito.{' '}
                <a href="/app/planos" className="font-semibold underline">
                  Conheça o Premium
                </a>
              </p>
            )}
          </div>
        )}
      </Card>

      {tipo === 'PROFESSOR' ? (
        <Card>
          <h2 className="mb-2 text-lg font-semibold">Sobre</h2>
          <p className="text-sm text-text-muted">{data.bio}</p>
          <h3 className="mb-2 mt-4 text-sm font-semibold">Especialidades</h3>
          <div className="flex flex-wrap gap-2">
            {data.especialidades.map((item) => (
              <Badge key={item} tone="neutral">
                {item}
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
            {data.estrutura.map((item) => (
              <Badge key={item} tone="neutral">
                {item}
              </Badge>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
