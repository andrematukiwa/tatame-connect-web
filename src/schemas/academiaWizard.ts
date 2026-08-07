import { z } from 'zod'
import { ESPECIALIDADE_VALUES, ESTRUTURA_VALUES, FAIXA_VALUES, TIPO_ESPACO_VALUES } from '@/types'

/** Account-level fields (only used at signup — /auth/register has no `nome`, only email/password/tipo). */
export const academiaAccountSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(8, 'A senha deve ter ao menos 8 caracteres'),
})
export type AcademiaAccountData = z.infer<typeof academiaAccountSchema>

/** Mirrors AcademiaProfileRequestDto step 1 (identidade). */
export const academiaProfileStep1Schema = z.object({
  nome: z.string().min(2, 'Informe o nome da academia'),
  responsavel: z.string().optional(),
  tipoEspaco: z.enum(TIPO_ESPACO_VALUES, { required_error: 'Selecione o tipo de espaço' }),
  enderecoAproximado: z.string().optional(),
  cidade: z.string().min(2, 'Informe a cidade'),
  bairro: z.string().optional(),
})

/** Mirrors AcademiaProfileRequestDto step 2 (estrutura). Note: no `horarios` here — the academia profile has no such field. */
export const academiaProfileStep2Schema = z.object({
  estrutura: z.array(z.enum(ESTRUTURA_VALUES)).optional().default([]),
})

/** Full AcademiaProfileRequestDto shape — used as-is by both the wizard and the edit-profile form. */
export const academiaProfileSchema = academiaProfileStep1Schema.merge(academiaProfileStep2Schema)
export type AcademiaProfileFormData = z.infer<typeof academiaProfileSchema>

/**
 * Mirrors VagaRequestDto. The academia wizard collects these fields too,
 * because (per the original 4-step prototype) step 3 is "vaga e perfil
 * procurado" — after creating the academia profile we also POST /vagas with
 * exactly this payload. `horarios` is a free-text field on the vaga (not a
 * grid) since that's the only place the backend stores any kind of schedule
 * for an academia.
 */
export const academiaVagaStepSchema = z.object({
  faixaMinima: z.enum(FAIXA_VALUES, { required_error: 'Selecione a faixa mínima' }),
  especialidades: z
    .array(z.enum(ESPECIALIDADE_VALUES))
    .min(1, 'Selecione ao menos uma especialidade desejada'),
  experienciaMinima: z.coerce
    .number({ invalid_type_error: 'Informe um número' })
    .min(0, 'Não pode ser negativo'),
  valorOferecido: z.coerce
    .number({ invalid_type_error: 'Informe um valor' })
    .min(0, 'Não pode ser negativo'),
  horarios: z.string().optional(),
  descricao: z.string().max(600, 'Máximo de 600 caracteres').optional(),
})
export type AcademiaVagaFormData = z.infer<typeof academiaVagaStepSchema>

export const academiaWizardSchema = academiaAccountSchema
  .merge(academiaProfileSchema)
  .merge(academiaVagaStepSchema)

export type AcademiaWizardData = z.infer<typeof academiaWizardSchema>

export const academiaStepFields: Record<number, (keyof AcademiaWizardData)[]> = {
  1: ['email', 'password', 'nome', 'responsavel', 'tipoEspaco', 'enderecoAproximado', 'cidade', 'bairro'],
  2: ['estrutura'],
  3: ['faixaMinima', 'especialidades', 'experienciaMinima', 'valorOferecido', 'horarios', 'descricao'],
  4: [],
}

export const academiaWizardDefaults: AcademiaWizardData = {
  email: '',
  password: '',
  nome: '',
  responsavel: '',
  tipoEspaco: 'PROPRIO',
  enderecoAproximado: '',
  cidade: '',
  bairro: '',
  estrutura: [],
  faixaMinima: 'BRANCA',
  especialidades: [],
  experienciaMinima: 0,
  valorOferecido: 0,
  horarios: '',
  descricao: '',
}
