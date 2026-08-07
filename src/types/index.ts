// Domain types mirroring the REAL Spring Boot DTOs (tatame-connect-service).
// The backend is treated as source of truth here: field names, optionality and
// enum values below were checked directly against the Java records/DTOs, not
// guessed from the product brief.

export type TipoConta = 'PROFESSOR' | 'ACADEMIA'

export const FAIXA_VALUES = ['BRANCA', 'AZUL', 'ROXA', 'MARROM', 'PRETA', 'CORAL'] as const
export type Faixa = (typeof FAIXA_VALUES)[number]

export const ESPECIALIDADE_VALUES = [
  'GI',
  'NO_GI',
  'INFANTIL',
  'COMPETICAO',
  'DEFESA_PESSOAL',
  'CONDICIONAMENTO_FISICO',
] as const
export type Especialidade = (typeof ESPECIALIDADE_VALUES)[number]

export const DISPONIBILIDADE_VALUES = ['MANHA', 'TARDE', 'NOITE', 'FINAL_DE_SEMANA'] as const
export type Disponibilidade = (typeof DISPONIBILIDADE_VALUES)[number]

export const TIPO_ESPACO_VALUES = ['PROPRIO', 'PARCERIA', 'COMPARTILHADO'] as const
export type TipoEspaco = (typeof TIPO_ESPACO_VALUES)[number]

export const ESTRUTURA_VALUES = [
  'TATAME',
  'VESTIARIO',
  'CHUVEIRO',
  'ESTACIONAMENTO',
  'AR_CONDICIONADO',
  'LOJA',
] as const
export type Estrutura = (typeof ESTRUTURA_VALUES)[number]

export const VAGA_STATUS_VALUES = ['ABERTA', 'FECHADA'] as const
export type VagaStatus = (typeof VAGA_STATUS_VALUES)[number]

export const PLANO_VALUES = ['GRATUITO', 'PREMIUM_PROFESSOR', 'PREMIUM_ACADEMIA'] as const
export type PlanoTipo = (typeof PLANO_VALUES)[number]

export const NOTIFICATION_TIPO_VALUES = [
  'NOVA_VAGA_COMPATIVEL',
  'NOVO_PROFESSOR',
  'VISUALIZACAO_PERFIL',
  'MENSAGEM',
  'OUTRO',
] as const
export type NotificationTipo = (typeof NOTIFICATION_TIPO_VALUES)[number]

/** Shape of JwtResponseDto — returned by both /auth/login and /auth/register. */
export interface Usuario {
  id: string
  email: string
  tipo: TipoConta
  plano: PlanoTipo
}

/**
 * ProfessorProfileResponseDto. No email/telefone/certificados/verificado/premium —
 * the backend simply doesn't have those fields on this resource.
 */
export interface ProfessorPerfil {
  id: string
  userId: string
  nome: string
  faixa: Faixa
  equipe?: string
  anosExperiencia: number
  especialidades: Especialidade[]
  disponibilidade?: Disponibilidade[]
  valorPretendido: number
  bio?: string
  cidade: string
  bairro?: string
}

/**
 * AcademiaProfileResponseDto. Has `verificado` (unlike the professor profile)
 * but still no `premium` field and no `horarios` — opening hours live on the
 * Vaga, not on the academia profile.
 */
export interface AcademiaPerfil {
  id: string
  userId: string
  nome: string
  responsavel?: string
  tipoEspaco: TipoEspaco
  estrutura?: Estrutura[]
  enderecoAproximado?: string
  cidade: string
  bairro?: string
  verificado: boolean
}

/**
 * VagaResponseDto. No titulo/academiaNome/cidade/bairro — the vaga only
 * stores the requirements + `academiaId`, which is the academia's *account*
 * (user) id, not the academia profile's own id. See src/hooks/useResolvePerfil.ts.
 */
export interface Vaga {
  id: string
  academiaId: string
  faixaMinima: Faixa
  especialidades: Especialidade[]
  experienciaMinima: number
  valorOferecido: number
  status: VagaStatus
  horarios?: string
  descricao?: string
}

/**
 * ConversationResponseDto. participanteAId/participanteBId are account (user)
 * ids. No denormalized name/avatar/last-message/unread-count.
 */
export interface Conversa {
  id: string
  participanteAId: string
  participanteBId: string
  arquivada: boolean
  criadaEm: string
}

/** MessageResponseDto. */
export interface Mensagem {
  id: string
  conversationId: string
  autorId: string
  corpo: string
  lida: boolean
  enviadoEm: string
}

/** FavoriteResponseDto. alvoId is an account (user) id, same caveat as Vaga.academiaId. */
export interface Favorito {
  id: string
  userId: string
  alvoId: string
  criadoEm: string
}

/** NotificationResponseDto. No titulo/corpo/link — those are derived client-side, see src/lib/enums.ts. */
export interface Notificacao {
  id: string
  tipo: NotificationTipo
  payload: string
  lida: boolean
  criadoEm: string
}

/** SubscriptionResponseDto. */
export interface Assinatura {
  id: string
  userId: string
  plano: PlanoTipo
  status: 'PENDING' | 'ACTIVE' | 'CANCELED'
  proximaCobranca?: string
}

/** Client-side only — there's no GET /plans endpoint on the backend. */
export interface Plano {
  id: PlanoTipo
  nome: string
  precoMensal: number
  recursos: string[]
}

export interface ApiErrorBody {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
  fields?: Record<string, string>
}

/** Spring Data's Page<T> shape. */
export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}
