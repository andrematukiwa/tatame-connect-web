// PT-BR display labels for the backend enums, plus the {value,label} option
// lists consumed by <Select>/<ChipMultiSelect>. Kept separate from
// src/types/index.ts so the type file stays a pure mirror of the DTOs.

import {
  DISPONIBILIDADE_VALUES,
  ESPECIALIDADE_VALUES,
  ESTRUTURA_VALUES,
  FAIXA_VALUES,
  TIPO_ESPACO_VALUES,
  type Disponibilidade,
  type Especialidade,
  type Estrutura,
  type Faixa,
  type NotificationTipo,
  type TipoEspaco,
  type VagaStatus,
} from '@/types'

export const FAIXA_LABELS: Record<Faixa, string> = {
  BRANCA: 'Branca',
  AZUL: 'Azul',
  ROXA: 'Roxa',
  MARROM: 'Marrom',
  PRETA: 'Preta',
  CORAL: 'Coral',
}
export const FAIXA_OPTIONS = FAIXA_VALUES.map((value) => ({ value, label: FAIXA_LABELS[value] }))

export const ESPECIALIDADE_LABELS: Record<Especialidade, string> = {
  GI: 'Jiu-Jitsu (Gi)',
  NO_GI: 'No-Gi',
  INFANTIL: 'Infantil',
  COMPETICAO: 'Competição',
  DEFESA_PESSOAL: 'Defesa pessoal',
  CONDICIONAMENTO_FISICO: 'Condicionamento físico',
}
export const ESPECIALIDADE_OPTIONS = ESPECIALIDADE_VALUES.map((value) => ({
  value,
  label: ESPECIALIDADE_LABELS[value],
}))

export const DISPONIBILIDADE_LABELS: Record<Disponibilidade, string> = {
  MANHA: 'Manhã',
  TARDE: 'Tarde',
  NOITE: 'Noite',
  FINAL_DE_SEMANA: 'Final de semana',
}
export const DISPONIBILIDADE_OPTIONS = DISPONIBILIDADE_VALUES.map((value) => ({
  value,
  label: DISPONIBILIDADE_LABELS[value],
}))

export const TIPO_ESPACO_LABELS: Record<TipoEspaco, string> = {
  PROPRIO: 'Próprio',
  PARCERIA: 'Em parceria',
  COMPARTILHADO: 'Espaço compartilhado',
}
export const TIPO_ESPACO_OPTIONS = TIPO_ESPACO_VALUES.map((value) => ({
  value,
  label: TIPO_ESPACO_LABELS[value],
}))

export const ESTRUTURA_LABELS: Record<Estrutura, string> = {
  TATAME: 'Tatame',
  VESTIARIO: 'Vestiário',
  CHUVEIRO: 'Chuveiro',
  ESTACIONAMENTO: 'Estacionamento',
  AR_CONDICIONADO: 'Ar condicionado',
  LOJA: 'Loja de equipamentos',
}
export const ESTRUTURA_OPTIONS = ESTRUTURA_VALUES.map((value) => ({ value, label: ESTRUTURA_LABELS[value] }))

export const VAGA_STATUS_LABELS: Record<VagaStatus, string> = {
  ABERTA: 'Aberta',
  FECHADA: 'Fechada',
}

/**
 * The backend only ever produces NOVA_VAGA_COMPATIVEL today (see
 * NotificationServiceImpl), but the enum has 4 more values reserved for
 * later — labels/links are defined for all 5 so the UI doesn't break when
 * they show up.
 */
export const NOTIFICATION_LABELS: Record<NotificationTipo, { titulo: string; corpo: string }> = {
  NOVA_VAGA_COMPATIVEL: {
    titulo: 'Nova vaga compatível',
    corpo: 'Uma academia publicou uma vaga que combina com o seu perfil.',
  },
  NOVO_PROFESSOR: {
    titulo: 'Novo professor',
    corpo: 'Um novo professor compatível com a sua vaga acabou de se cadastrar.',
  },
  VISUALIZACAO_PERFIL: {
    titulo: 'Visualização de perfil',
    corpo: 'Alguém visualizou o seu perfil recentemente.',
  },
  MENSAGEM: {
    titulo: 'Nova mensagem',
    corpo: 'Você recebeu uma nova mensagem.',
  },
  OUTRO: {
    titulo: 'Notificação',
    corpo: 'Você tem uma nova notificação no Tatame Connect.',
  },
}

export function notificationLinkFor(tipo: NotificationTipo, payload: string): string | undefined {
  if (!payload) return undefined
  switch (tipo) {
    case 'NOVA_VAGA_COMPATIVEL':
      return `/app/vagas/${payload}`
    case 'MENSAGEM':
      return `/app/mensagens/${payload}`
    case 'NOVO_PROFESSOR':
      return `/app/perfil/${payload}`
    default:
      return undefined
  }
}
