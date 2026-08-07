import { z } from 'zod'
import { DISPONIBILIDADE_VALUES, ESPECIALIDADE_VALUES, FAIXA_VALUES } from '@/types'

/** Account-level fields (only used at signup — /auth/register has no `nome`, only email/password/tipo). */
export const professorAccountSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(8, 'A senha deve ter ao menos 8 caracteres'),
})
export type ProfessorAccountData = z.infer<typeof professorAccountSchema>

/** Mirrors ProfessorProfileRequestDto step 1 (identity/graduação). */
export const professorProfileStep1Schema = z.object({
  nome: z.string().min(3, 'Informe seu nome completo'),
  cidade: z.string().min(2, 'Informe a cidade'),
  bairro: z.string().optional(),
  faixa: z.enum(FAIXA_VALUES, { required_error: 'Selecione sua faixa' }),
  equipe: z.string().optional(),
  anosExperiencia: z.coerce
    .number({ invalid_type_error: 'Informe um número' })
    .min(0, 'Não pode ser negativo')
    .max(60, 'Verifique o valor informado'),
})

/** Mirrors ProfessorProfileRequestDto step 2 (perfil profissional). */
export const professorProfileStep2Schema = z.object({
  valorPretendido: z.coerce
    .number({ invalid_type_error: 'Informe um valor' })
    .min(0, 'Não pode ser negativo'),
  bio: z.string().max(600, 'Máximo de 600 caracteres').optional(),
  especialidades: z
    .array(z.enum(ESPECIALIDADE_VALUES))
    .min(1, 'Selecione ao menos uma especialidade'),
  disponibilidade: z.array(z.enum(DISPONIBILIDADE_VALUES)).optional().default([]),
})

/** Full ProfessorProfileRequestDto shape — used as-is by both the wizard and the edit-profile form. */
export const professorProfileSchema = professorProfileStep1Schema.merge(professorProfileStep2Schema)
export type ProfessorProfileFormData = z.infer<typeof professorProfileSchema>

/**
 * Certificates are wizard-only UI state: there is no upload endpoint on the
 * backend, so these files never leave the browser (kept only so step 3 of
 * the wizard keeps working as a local-only preview list).
 */
export const professorCertificadosSchema = z.object({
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

export const professorWizardSchema = professorAccountSchema
  .merge(professorProfileSchema)
  .merge(professorCertificadosSchema)

export type ProfessorWizardData = z.infer<typeof professorWizardSchema>

export const professorStepFields: Record<number, (keyof ProfessorWizardData)[]> = {
  1: ['email', 'password', 'nome', 'cidade', 'bairro', 'faixa', 'equipe', 'anosExperiencia'],
  2: ['valorPretendido', 'bio', 'especialidades', 'disponibilidade'],
  3: ['certificados'],
  4: [],
}

export const professorWizardDefaults: ProfessorWizardData = {
  email: '',
  password: '',
  nome: '',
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
