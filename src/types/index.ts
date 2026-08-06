// Domain types shared across the app.
// The backend contract is still being scaffolded in parallel; these shapes
// reflect the "obvious" REST resources described in the product brief and
// should be adjusted once the real Spring Boot DTOs are published.

export type TipoConta = 'PROFESSOR' | 'ACADEMIA'

export type Faixa =
  | 'BRANCA'
  | 'AZUL'
  | 'ROXA'
  | 'MARROM'
  | 'PRETA'
  | 'CORAL'
  | 'VERMELHA'

export type PlanoTipo = 'GRATUITO' | 'PREMIUM_PROFESSOR' | 'PREMIUM_ACADEMIA'

export interface Usuario {
  id: string
  nome: string
  email: string
  tipo: TipoConta
  avatarUrl?: string
  plano: PlanoTipo
  criadoEm: string
}

export interface Especialidade {
  id: string
  nome: string
}

export interface DisponibilidadeSlot {
  dia: 'SEG' | 'TER' | 'QUA' | 'QUI' | 'SEX' | 'SAB' | 'DOM'
  periodo: 'MANHA' | 'TARDE' | 'NOITE'
}

export interface Certificado {
  id: string
  nome: string
  arquivo?: File
  url?: string
}

export interface ProfessorPerfil {
  id: string
  usuarioId: string
  nome: string
  email: string
  telefone: string
  cidade: string
  bairro: string
  faixa: Faixa
  equipe: string
  anosExperiencia: number
  valorPretendido: number
  bio: string
  especialidades: string[]
  disponibilidade: DisponibilidadeSlot[]
  certificados: Certificado[]
  verificado: boolean
  premium: boolean
  avatarUrl?: string
  distanciaKm?: number
}

export interface AcademiaPerfil {
  id: string
  usuarioId: string
  nomeFantasia: string
  email: string
  telefone: string
  cidade: string
  bairro: string
  estrutura: string[]
  horarios: DisponibilidadeSlot[]
  verificado: boolean
  premium: boolean
  avatarUrl?: string
  distanciaKm?: number
}

export type VagaStatus = 'ABERTA' | 'PAUSADA' | 'FECHADA'

export interface Vaga {
  id: string
  academiaId: string
  academiaNome: string
  titulo: string
  faixaMinima: Faixa
  especialidades: string[]
  valorOferecido: number
  horarios: DisponibilidadeSlot[]
  descricaoPerfilProcurado: string
  status: VagaStatus
  criadoEm: string
  cidade: string
  bairro: string
}

export interface Conversa {
  id: string
  participanteId: string
  participanteNome: string
  participanteAvatarUrl?: string
  participanteTipo: TipoConta
  ultimaMensagem?: string
  ultimaMensagemEm?: string
  naoLidas: number
}

export interface Mensagem {
  id: string
  conversaId: string
  remetenteId: string
  texto: string
  enviadaEm: string
  lida: boolean
}

export interface Favorito {
  id: string
  alvoId: string
  alvoTipo: TipoConta
  criadoEm: string
}

export interface Notificacao {
  id: string
  titulo: string
  corpo: string
  lida: boolean
  criadoEm: string
  link?: string
}

export interface Plano {
  id: PlanoTipo
  nome: string
  precoMensal: number
  recursos: string[]
}

export interface UsoMensal {
  conversasIniciadas: number
  limiteConversas: number
}

export interface ApiErrorBody {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
  fields?: Record<string, string>
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}
