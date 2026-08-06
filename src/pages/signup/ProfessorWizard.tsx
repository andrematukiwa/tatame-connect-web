import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Button, Card, Input, Select, Textarea, Badge } from '@/components/ui'
import { ChipMultiSelect } from '@/components/form/ChipMultiSelect'
import { AvailabilityGrid } from '@/components/form/AvailabilityGrid'
import { WizardSteps } from '@/components/form/WizardSteps'
import {
  FAIXA_OPTIONS,
  ESPECIALIDADE_OPTIONS,
  professorWizardSchema,
  professorWizardDefaults,
  professorStepFields,
  type ProfessorWizardData,
} from '@/schemas/professorWizard'
import { criarProfessor } from '@/api/professor'
import { useAuthStore } from '@/store/authStore'

const STEP_LABELS = ['Dados pessoais', 'Informações profissionais', 'Certificados', 'Revisão']

const FAIXA_LABELS: Record<(typeof FAIXA_OPTIONS)[number], string> = {
  BRANCA: 'Branca',
  AZUL: 'Azul',
  ROXA: 'Roxa',
  MARROM: 'Marrom',
  PRETA: 'Preta',
  CORAL: 'Coral',
  VERMELHA: 'Vermelha',
}

export function ProfessorWizard() {
  const navigate = useNavigate()
  const usuario = useAuthStore((state) => state.usuario)
  const [step, setStep] = useState(1)

  const {
    register,
    control,
    handleSubmit,
    trigger,
    watch,
    formState: { errors },
  } = useForm<ProfessorWizardData>({
    resolver: zodResolver(professorWizardSchema),
    defaultValues: professorWizardDefaults,
    mode: 'onBlur',
  })

  const values = watch()

  const mutation = useMutation({
    mutationFn: (data: ProfessorWizardData) =>
      criarProfessor({
        nome: data.nome,
        email: data.email,
        telefone: data.telefone,
        cidade: data.cidade,
        bairro: data.bairro,
        faixa: data.faixa,
        equipe: data.equipe,
        anosExperiencia: data.anosExperiencia,
        valorPretendido: data.valorPretendido,
        bio: data.bio,
        especialidades: data.especialidades,
        disponibilidade: data.disponibilidade,
      }),
    onSuccess: () => navigate('/app'),
  })

  async function goNext() {
    const fields = professorStepFields[step]
    const valid = fields.length === 0 || (await trigger(fields))
    if (valid) setStep((current) => Math.min(current + 1, 4))
  }

  function goBack() {
    setStep((current) => Math.max(current - 1, 1))
  }

  return (
    <Card className="p-6 sm:p-8">
      <div className="mb-2 flex items-center gap-2">
        <Badge tone="professor">Cadastro de Professor</Badge>
        {usuario && <Badge tone="neutral">{usuario.email}</Badge>}
      </div>
      <WizardSteps steps={STEP_LABELS} current={step} accent="professor" />

      <form
        onSubmit={handleSubmit((data) => mutation.mutate(data))}
        className="flex flex-col gap-5"
      >
        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Nome completo" error={errors.nome?.message} {...register('nome')} />
            <Input label="E-mail" type="email" error={errors.email?.message} {...register('email')} />
            <Input label="Telefone" error={errors.telefone?.message} {...register('telefone')} />
            <Input label="Cidade" error={errors.cidade?.message} {...register('cidade')} />
            <Input label="Bairro" error={errors.bairro?.message} {...register('bairro')} />
            <Select
              label="Faixa"
              options={FAIXA_OPTIONS.map((faixa) => ({ value: faixa, label: FAIXA_LABELS[faixa] }))}
              error={errors.faixa?.message}
              {...register('faixa')}
            />
            <Input label="Equipe" error={errors.equipe?.message} {...register('equipe')} />
            <Input
              label="Anos de experiência"
              type="number"
              min={0}
              error={errors.anosExperiencia?.message}
              {...register('anosExperiencia')}
            />
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <Input
              label="Valor pretendido (R$/mês)"
              type="number"
              min={0}
              error={errors.valorPretendido?.message}
              {...register('valorPretendido')}
            />
            <Textarea
              label="Bio"
              placeholder="Conte sua trajetória no jiu-jitsu..."
              error={errors.bio?.message}
              {...register('bio')}
            />
            <Controller
              control={control}
              name="especialidades"
              render={({ field }) => (
                <ChipMultiSelect
                  label="Especialidades"
                  options={ESPECIALIDADE_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.especialidades?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="disponibilidade"
              render={({ field }) => (
                <AvailabilityGrid
                  label="Disponibilidade"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.disponibilidade?.message}
                />
              )}
            />
          </div>
        )}

        {step === 3 && (
          <Controller
            control={control}
            name="certificados"
            render={({ field }) => (
              <div className="flex flex-col gap-3">
                <span className="text-sm font-medium text-text">Certificados (opcional)</span>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(event) => {
                    const files = Array.from(event.target.files ?? [])
                    field.onChange([
                      ...field.value,
                      ...files.map((file) => ({
                        id: `${file.name}-${file.lastModified}`,
                        nome: file.name,
                        arquivo: file,
                      })),
                    ])
                  }}
                  className="rounded-lg border border-dashed border-border bg-surface-2 px-3.5 py-6 text-sm text-text-muted"
                />
                {field.value.length > 0 && (
                  <ul className="flex flex-col gap-2">
                    {field.value.map((cert, index) => (
                      <li
                        key={cert.id}
                        className="flex items-center justify-between rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm"
                      >
                        <span>{cert.nome}</span>
                        <button
                          type="button"
                          onClick={() =>
                            field.onChange(field.value.filter((_, i) => i !== index))
                          }
                          className="text-xs font-semibold text-professor"
                        >
                          Remover
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          />
        )}

        {step === 4 && (
          <div className="flex flex-col gap-4 text-sm">
            <h2 className="text-base font-semibold">Revise seus dados</h2>
            <ReviewRow label="Nome" value={values.nome} />
            <ReviewRow label="E-mail" value={values.email} />
            <ReviewRow label="Telefone" value={values.telefone} />
            <ReviewRow label="Cidade / Bairro" value={`${values.cidade} / ${values.bairro}`} />
            <ReviewRow label="Faixa" value={FAIXA_LABELS[values.faixa]} />
            <ReviewRow label="Equipe" value={values.equipe} />
            <ReviewRow label="Anos de experiência" value={String(values.anosExperiencia)} />
            <ReviewRow label="Valor pretendido" value={`R$ ${values.valorPretendido}/mês`} />
            <ReviewRow label="Bio" value={values.bio} />
            <ReviewRow label="Especialidades" value={values.especialidades.join(', ') || '—'} />
            <ReviewRow
              label="Disponibilidade"
              value={
                values.disponibilidade.length
                  ? `${values.disponibilidade.length} horário(s) selecionado(s)`
                  : '—'
              }
            />
            <ReviewRow
              label="Certificados"
              value={values.certificados?.length ? `${values.certificados.length} arquivo(s)` : 'Nenhum'}
            />
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            context="professor"
            onClick={goBack}
            disabled={step === 1}
          >
            Voltar
          </Button>

          {step < 4 ? (
            <Button type="button" context="professor" onClick={goNext}>
              Continuar
            </Button>
          ) : (
            <Button type="submit" context="professor" isLoading={mutation.isPending}>
              Criar perfil de professor
            </Button>
          )}
        </div>
      </form>
    </Card>
  )
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-border pb-2 last:border-0">
      <span className="text-xs font-medium uppercase tracking-wide text-text-faint">{label}</span>
      <span className="text-text">{value || '—'}</span>
    </div>
  )
}
