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
  academiaWizardSchema,
  academiaWizardDefaults,
  academiaStepFields,
  ESTRUTURA_OPTIONS,
  ESPECIALIDADE_OPTIONS,
  type AcademiaWizardData,
} from '@/schemas/academiaWizard'
import { FAIXA_OPTIONS } from '@/schemas/professorWizard'
import { criarAcademia } from '@/api/academia'
import { criarVaga } from '@/api/vaga'
import { useAuthStore } from '@/store/authStore'

const STEP_LABELS = ['Dados básicos', 'Estrutura e horários', 'Vaga e perfil procurado', 'Revisão']

const FAIXA_LABELS: Record<(typeof FAIXA_OPTIONS)[number], string> = {
  BRANCA: 'Branca',
  AZUL: 'Azul',
  ROXA: 'Roxa',
  MARROM: 'Marrom',
  PRETA: 'Preta',
  CORAL: 'Coral',
  VERMELHA: 'Vermelha',
}

export function AcademiaWizard() {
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
  } = useForm<AcademiaWizardData>({
    resolver: zodResolver(academiaWizardSchema),
    defaultValues: academiaWizardDefaults,
    mode: 'onBlur',
  })

  const values = watch()

  const mutation = useMutation({
    mutationFn: async (data: AcademiaWizardData) => {
      const academia = await criarAcademia({
        nomeFantasia: data.nomeFantasia,
        email: data.email,
        telefone: data.telefone,
        cidade: data.cidade,
        bairro: data.bairro,
        estrutura: data.estrutura,
        horarios: data.horarios,
      })
      await criarVaga({
        titulo: data.titulo,
        faixaMinima: data.faixaMinima,
        especialidades: data.especialidades,
        valorOferecido: data.valorOferecido,
        horarios: data.horarios,
        descricaoPerfilProcurado: data.descricaoPerfilProcurado,
        cidade: data.cidade,
        bairro: data.bairro,
      })
      return academia
    },
    onSuccess: () => navigate('/app'),
  })

  async function goNext() {
    const fields = academiaStepFields[step]
    const valid = fields.length === 0 || (await trigger(fields))
    if (valid) setStep((current) => Math.min(current + 1, 4))
  }

  function goBack() {
    setStep((current) => Math.max(current - 1, 1))
  }

  return (
    <Card className="p-6 sm:p-8">
      <div className="mb-2 flex items-center gap-2">
        <Badge tone="academia">Cadastro de Academia</Badge>
        {usuario && <Badge tone="neutral">{usuario.email}</Badge>}
      </div>
      <WizardSteps steps={STEP_LABELS} current={step} accent="academia" />

      <form
        onSubmit={handleSubmit((data) => mutation.mutate(data))}
        className="flex flex-col gap-5"
      >
        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nome da academia"
              error={errors.nomeFantasia?.message}
              {...register('nomeFantasia')}
            />
            <Input label="E-mail" type="email" error={errors.email?.message} {...register('email')} />
            <Input label="Telefone" error={errors.telefone?.message} {...register('telefone')} />
            <Input label="Cidade" error={errors.cidade?.message} {...register('cidade')} />
            <Input label="Bairro" error={errors.bairro?.message} {...register('bairro')} />
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-4">
            <Controller
              control={control}
              name="estrutura"
              render={({ field }) => (
                <ChipMultiSelect
                  label="Estrutura da academia"
                  options={ESTRUTURA_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.estrutura?.message}
                  accent="academia"
                />
              )}
            />
            <Controller
              control={control}
              name="horarios"
              render={({ field }) => (
                <AvailabilityGrid
                  label="Horários de funcionamento"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.horarios?.message}
                  accent="academia"
                />
              )}
            />
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <Input
              label="Título da vaga"
              placeholder="Ex.: Professor(a) de Jiu-Jitsu — turmas adultas"
              error={errors.titulo?.message}
              {...register('titulo')}
            />
            <Select
              label="Faixa mínima exigida"
              options={FAIXA_OPTIONS.map((faixa) => ({ value: faixa, label: FAIXA_LABELS[faixa] }))}
              error={errors.faixaMinima?.message}
              {...register('faixaMinima')}
            />
            <Controller
              control={control}
              name="especialidades"
              render={({ field }) => (
                <ChipMultiSelect
                  label="Especialidades desejadas"
                  options={ESPECIALIDADE_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.especialidades?.message}
                  accent="academia"
                />
              )}
            />
            <Input
              label="Valor oferecido (R$/mês)"
              type="number"
              min={0}
              error={errors.valorOferecido?.message}
              {...register('valorOferecido')}
            />
            <Textarea
              label="Perfil de professor procurado"
              placeholder="Descreva o perfil ideal para a vaga..."
              error={errors.descricaoPerfilProcurado?.message}
              {...register('descricaoPerfilProcurado')}
            />
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-4 text-sm">
            <h2 className="text-base font-semibold">Revise seus dados</h2>
            <ReviewRow label="Academia" value={values.nomeFantasia} />
            <ReviewRow label="E-mail" value={values.email} />
            <ReviewRow label="Telefone" value={values.telefone} />
            <ReviewRow label="Cidade / Bairro" value={`${values.cidade} / ${values.bairro}`} />
            <ReviewRow label="Estrutura" value={values.estrutura.join(', ') || '—'} />
            <ReviewRow
              label="Horários"
              value={values.horarios.length ? `${values.horarios.length} horário(s) selecionado(s)` : '—'}
            />
            <ReviewRow label="Título da vaga" value={values.titulo} />
            <ReviewRow label="Faixa mínima" value={FAIXA_LABELS[values.faixaMinima]} />
            <ReviewRow label="Especialidades desejadas" value={values.especialidades.join(', ') || '—'} />
            <ReviewRow label="Valor oferecido" value={`R$ ${values.valorOferecido}/mês`} />
            <ReviewRow label="Perfil procurado" value={values.descricaoPerfilProcurado} />
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            context="academia"
            onClick={goBack}
            disabled={step === 1}
          >
            Voltar
          </Button>

          {step < 4 ? (
            <Button type="button" context="academia" onClick={goNext}>
              Continuar
            </Button>
          ) : (
            <Button type="submit" context="academia" isLoading={mutation.isPending}>
              Criar perfil de academia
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
