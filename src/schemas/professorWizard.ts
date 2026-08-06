import { z } from 'zod'

export const FAIXA_OPTIONS = [
  'BRANCA',
  'AZUL',
  'ROXA',
  'MARROM',
  'PRETA',
  'CORAL',
  'VERMELHA',
] as const

export const ESPECIALIDADE_OPTIONS = [
  'Jiu-Jitsu Gi',
  'No-Gi',
  'Infantil',
  'Competição',
  'Iniciantes',
  'Autodefesa',
  'Condicionamento físico',
  'Faixas pretas',
]

const disponibilidadeSlotSchema = z.object({
  dia: z.enum(['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB', 'DOM']),
  periodo: z.enum(['MANHA', 'TARDE', 'NOITE']),
})

export const professorStep1Schema = z.object({
  nome: z.string().min(3, 'Informe seu nome completo'),
  email: z.string().email('E-mail inválido'),
  telefone: z.string().min(8, 'Telefone inválido'),
  cidade: z.string().min(2, 'Informe a cidade'),
  bairro: z.string().min(2, 'Informe o bairro'),
  faixa: z.enum(FAIXA_OPTIONS, { required_error: 'Selecione sua faixa' }),
  equipe: z.string().min(2, 'Informe sua equipe/academia de origem'),
  anosExperiencia: z.coerce
    .number({ invalid_type_error: 'Informe um número' })
    .min(0, 'Não pode ser negativo')
    .max(60, 'Verifique o valor informado'),
})

export const professorStep2Schema = z.object({
  valorPretendido: z.coerce
    .number({ invalid_type_error: 'Informe um valor' })
    .min(0, 'Não pode ser negativo'),
  bio: z
    .string()
    .min(20, 'Escreva pelo menos 20 caracteres')
    .max(600, 'Máximo de 600 caracteres'),
  especialidades: z.array(z.string()).min(1, 'Selecione ao menos uma especialidade'),
  disponibilidade: z.array(disponibilidadeSlotSchema).min(1, 'Selecione ao menos um horário'),
})

export const professorStep3Schema = z.object({
  certificados: z
    .array(
      z.object({
        id: z.string(),
        nome: z.string().min(1, 'Dê um nome ao certificado'),
        arquivo: z.instanceof(File).optional(),
      }),
    )
    .optional()
    .default([]),
})

export const professorWizardSchema = professorStep1Schema
  .merge(professorStep2Schema)
  .merge(professorStep3Schema)

export type ProfessorWizardData = z.infer<typeof professorWizardSchema>

export const professorStepFields: Record<number, (keyof ProfessorWizardData)[]> = {
  1: ['nome', 'email', 'telefone', 'cidade', 'bairro', 'faixa', 'equipe', 'anosExperiencia'],
  2: ['valorPretendido', 'bio', 'especialidades', 'disponibilidade'],
  3: ['certificados'],
  4: [],
}

export const professorWizardDefaults: ProfessorWizardData = {
  nome: '',
  email: '',
  telefone: '',
  cidade: '',
  bairro: '',
  faixa: 'BRANCA',
  equipe: '',
  anosExperiencia: 0,
  valorPretendido: 0,
  bio: '',
  especialidades: [],
  disponibilidade: [],
  certificados: [],
}
