import { z } from 'zod'
import { FAIXA_OPTIONS, ESPECIALIDADE_OPTIONS } from './professorWizard'

export const ESTRUTURA_OPTIONS = [
  'Tatame profissional',
  'Vestiário',
  'Estacionamento',
  'Loja de equipamentos',
  'Sala de musculação',
  'Ar condicionado',
  'Turmas infantis',
  'Turmas de competição',
]

const disponibilidadeSlotSchema = z.object({
  dia: z.enum(['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB', 'DOM']),
  periodo: z.enum(['MANHA', 'TARDE', 'NOITE']),
})

export const academiaStep1Schema = z.object({
  nomeFantasia: z.string().min(2, 'Informe o nome da academia'),
  email: z.string().email('E-mail inválido'),
  telefone: z.string().min(8, 'Telefone inválido'),
  cidade: z.string().min(2, 'Informe a cidade'),
  bairro: z.string().min(2, 'Informe o bairro'),
})

export const academiaStep2Schema = z.object({
  estrutura: z.array(z.string()).min(1, 'Selecione ao menos um item de estrutura'),
  horarios: z.array(disponibilidadeSlotSchema).min(1, 'Selecione ao menos um horário de funcionamento'),
})

export const academiaStep3Schema = z.object({
  titulo: z.string().min(4, 'Dê um título para a vaga'),
  faixaMinima: z.enum(FAIXA_OPTIONS, { required_error: 'Selecione a faixa mínima' }),
  especialidades: z.array(z.string()).min(1, 'Selecione ao menos uma especialidade desejada'),
  valorOferecido: z.coerce
    .number({ invalid_type_error: 'Informe um valor' })
    .min(0, 'Não pode ser negativo'),
  descricaoPerfilProcurado: z
    .string()
    .min(20, 'Escreva pelo menos 20 caracteres')
    .max(600, 'Máximo de 600 caracteres'),
})

export const academiaWizardSchema = academiaStep1Schema
  .merge(academiaStep2Schema)
  .merge(academiaStep3Schema)

export type AcademiaWizardData = z.infer<typeof academiaWizardSchema>

export const academiaStepFields: Record<number, (keyof AcademiaWizardData)[]> = {
  1: ['nomeFantasia', 'email', 'telefone', 'cidade', 'bairro'],
  2: ['estrutura', 'horarios'],
  3: ['titulo', 'faixaMinima', 'especialidades', 'valorOferecido', 'descricaoPerfilProcurado'],
  4: [],
}

export const academiaWizardDefaults: AcademiaWizardData = {
  nomeFantasia: '',
  email: '',
  telefone: '',
  cidade: '',
  bairro: '',
  estrutura: [],
  horarios: [],
  titulo: '',
  faixaMinima: 'BRANCA',
  especialidades: [],
  valorOferecido: 0,
  descricaoPerfilProcurado: '',
}

export { ESPECIALIDADE_OPTIONS }
