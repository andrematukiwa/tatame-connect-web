import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Button, Card, Input, Select, Textarea, Badge } from '@/components/ui'
import { ChipMultiSelect } from '@/components/form/ChipMultiSelect'
import { WizardSteps } from '@/components/form/WizardSteps'
import { LivePreviewCard } from '@/components/form/LivePreviewCard'
import { AcademiaProfilePreview, VagaPreview } from '@/components/form/previewContents'
import { ESPECIALIDADE_OPTIONS, ESTRUTURA_OPTIONS, FAIXA_LABELS, FAIXA_OPTIONS, TIPO_ESPACO_OPTIONS } from '@/lib/enums'
import {
  academiaWizardSchema,
  academiaWizardDefaults,
  academiaStepFields,
  type AcademiaWizardData,
} from '@/schemas/academiaWizard'
import { registrar } from '@/api/auth'
import { criarAcademia } from '@/api/academia'
import { criarVaga } from '@/api/vaga'
import { ApiError } from '@/api/client'
import { useAuthStore } from '@/store/authStore'

const STEP_LABELS = ['Conta e dados básicos', 'Estrutura', 'Vaga', 'Revisão']

export function AcademiaWizard() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [serverError, setServerError] = useState<string | null>(null)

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
      // Só pula o /auth/register se a sessão já autenticada for realmente
      // desta mesma tentativa de cadastro (mesmo e-mail, mesmo tipo) — ex.:
      // usuário reenviou o formulário depois de uma falha na criação do
      // perfil/vaga. Nunca reaproveita uma sessão de outra conta/tipo que
      // por acaso esteja persistida no localStorage (ex.: login antigo).
      const sessaoAtual = useAuthStore.getState()
      const éRetentativaDaMesmaConta =
        sessaoAtual.isAuthenticated &&
        sessaoAtual.usuario?.email === data.email &&
        sessaoAtual.usuario?.tipo === 'ACADEMIA'

      if (!éRetentativaDaMesmaConta) {
        const auth = await registrar({ email: data.email, password: data.password, tipo: 'ACADEMIA' })
        useAuthStore.getState().setSession(auth.token, {
          id: auth.userId,
          email: data.email,
          tipo: auth.tipo,
          plano: auth.plano,
        })
      }

      const academia = await criarAcademia({
        nome: data.nome,
        responsavel: data.responsavel,
        tipoEspaco: data.tipoEspaco,
        estrutura: data.estrutura,
        enderecoAproximado: data.enderecoAproximado,
        cidade: data.cidade,
        bairro: data.bairro,
      })

      await criarVaga({
        faixaMinima: data.faixaMinima,
        especialidades: data.especialidades,
        experienciaMinima: data.experienciaMinima,
        valorOferecido: data.valorOferecido,
        horarios: data.horarios,
        descricao: data.descricao,
      })

      return academia
    },
    onSuccess: () => navigate('/app'),
    onError: (error) => {
      setServerError(
        error instanceof ApiError ? error.message : 'Não foi possível concluir o cadastro. Tente novamente.',
      )
    },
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
    <div>
      {/* Spec section C: same sticky stepper + split form/preview skeleton as the professor wizard. */}
      <div className="mb-6 lg:sticky lg:top-0 lg:z-10 lg:bg-bg lg:pb-4">
        <div className="mb-2 flex items-center gap-2">
          <Badge tone="academia">Cadastro de Academia</Badge>
        </div>
        <WizardSteps steps={STEP_LABELS} current={step} accent="academia" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr] lg:items-start">
        <Card className="order-2 p-6 sm:p-8 lg:order-1">
          <form
            onSubmit={handleSubmit((data) => {
              setServerError(null)
              mutation.mutate(data)
            })}
            className="flex flex-col gap-5"
          >
            {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="E-mail" type="email" error={errors.email?.message} {...register('email')} />
            <Input
              label="Senha"
              type="password"
              placeholder="Mínimo de 8 caracteres"
              error={errors.password?.message}
              {...register('password')}
            />
            <Input label="Nome da academia" error={errors.nome?.message} {...register('nome')} />
            <Input label="Responsável (opcional)" error={errors.responsavel?.message} {...register('responsavel')} />
            <Select
              label="Tipo de espaço"
              options={TIPO_ESPACO_OPTIONS}
              error={errors.tipoEspaco?.message}
              {...register('tipoEspaco')}
            />
            <Input
              label="Endereço aproximado (opcional)"
              error={errors.enderecoAproximado?.message}
              {...register('enderecoAproximado')}
            />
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
                  value={field.value ?? []}
                  onChange={field.onChange}
                  error={errors.estrutura?.message}
                  accent="academia"
                />
              )}
            />
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-text-muted">
              Publique já a primeira vaga da sua academia — professores compatíveis serão notificados.
            </p>
            <Select
              label="Faixa mínima exigida"
              options={FAIXA_OPTIONS}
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
              label="Experiência mínima (anos)"
              type="number"
              min={0}
              error={errors.experienciaMinima?.message}
              {...register('experienciaMinima')}
            />
            <Input
              label="Valor oferecido (R$/mês)"
              type="number"
              min={0}
              error={errors.valorOferecido?.message}
              {...register('valorOferecido')}
            />
            <Input
              label="Horários (opcional)"
              placeholder="Ex.: Seg. a sex., 19h-21h"
              error={errors.horarios?.message}
              {...register('horarios')}
            />
            <Textarea
              label="Descrição da vaga (opcional)"
              placeholder="Descreva o perfil ideal para a vaga..."
              error={errors.descricao?.message}
              {...register('descricao')}
            />
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-4 text-sm">
            <h2 className="text-base font-semibold">Revise seus dados</h2>
            <ReviewRow label="E-mail" value={values.email} />
            <ReviewRow label="Academia" value={values.nome} />
            <ReviewRow label="Responsável" value={values.responsavel || '—'} />
            <ReviewRow label="Tipo de espaço" value={TIPO_ESPACO_OPTIONS.find((o) => o.value === values.tipoEspaco)?.label ?? values.tipoEspaco} />
            <ReviewRow label="Cidade / Bairro" value={`${values.cidade} / ${values.bairro || '—'}`} />
            <ReviewRow label="Estrutura" value={values.estrutura?.length ? `${values.estrutura.length} item(ns)` : '—'} />
            <ReviewRow label="Faixa mínima da vaga" value={FAIXA_LABELS[values.faixaMinima]} />
            <ReviewRow label="Especialidades desejadas" value={values.especialidades.join(', ') || '—'} />
            <ReviewRow label="Experiência mínima" value={`${values.experienciaMinima} ano(s)`} />
            <ReviewRow label="Valor oferecido" value={`R$ ${values.valorOferecido}/mês`} />
            <ReviewRow label="Horários" value={values.horarios || '—'} />
            <ReviewRow label="Descrição" value={values.descricao || '—'} />
          </div>
        )}

        {serverError && (
          <p className="rounded-lg border border-academia/30 bg-academia/10 px-3 py-2 text-sm text-academia">
            {serverError}
          </p>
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
              Criar academia e publicar vaga
            </Button>
          )}
        </div>
          </form>
        </Card>

        <div className="order-1 lg:order-2">
          <LivePreviewCard title="Prévia da academia" accent="academia">
            <AcademiaProfilePreview
              nome={values.nome}
              tipoEspaco={values.tipoEspaco}
              cidade={values.cidade}
              bairro={values.bairro}
              estrutura={values.estrutura}
            />
            <VagaPreview
              faixaMinima={values.faixaMinima}
              especialidades={values.especialidades}
              experienciaMinima={values.experienciaMinima}
              valorOferecido={values.valorOferecido}
              horarios={values.horarios}
            />
          </LivePreviewCard>
        </div>
      </div>
    </div>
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
