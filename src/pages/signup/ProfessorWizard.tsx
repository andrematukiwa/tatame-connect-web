import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Button, Card, Input, Select, Textarea, Badge } from '@/components/ui'
import { ChipMultiSelect } from '@/components/form/ChipMultiSelect'
import { WizardSteps } from '@/components/form/WizardSteps'
import { LivePreviewCard } from '@/components/form/LivePreviewCard'
import { ProfessorProfilePreview } from '@/components/form/previewContents'
import { DISPONIBILIDADE_OPTIONS, ESPECIALIDADE_OPTIONS, FAIXA_LABELS, FAIXA_OPTIONS } from '@/lib/enums'
import {
  professorWizardSchema,
  professorWizardDefaults,
  professorStepFields,
  type ProfessorWizardData,
} from '@/schemas/professorWizard'
import { registrar } from '@/api/auth'
import { criarProfessor } from '@/api/professor'
import { ApiError } from '@/api/client'
import { useAuthStore } from '@/store/authStore'

const STEP_LABELS = ['Conta e dados pessoais', 'Informações profissionais', 'Certificados', 'Revisão']

export function ProfessorWizard() {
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
  } = useForm<ProfessorWizardData>({
    resolver: zodResolver(professorWizardSchema),
    defaultValues: professorWizardDefaults,
    mode: 'onBlur',
  })

  const values = watch()

  const mutation = useMutation({
    mutationFn: async (data: ProfessorWizardData) => {
      // Só pula o /auth/register se a sessão já autenticada for realmente
      // desta mesma tentativa de cadastro (mesmo e-mail, mesmo tipo) — ex.:
      // usuário reenviou o formulário depois de uma falha na criação do
      // perfil. Nunca reaproveita uma sessão de outra conta/tipo que por
      // acaso esteja persistida no localStorage (ex.: login antigo).
      const sessaoAtual = useAuthStore.getState()
      const éRetentativaDaMesmaConta =
        sessaoAtual.isAuthenticated &&
        sessaoAtual.usuario?.email === data.email &&
        sessaoAtual.usuario?.tipo === 'PROFESSOR'

      if (!éRetentativaDaMesmaConta) {
        const auth = await registrar({ email: data.email, password: data.password, tipo: 'PROFESSOR' })
        useAuthStore.getState().setSession(auth.token, {
          id: auth.userId,
          email: data.email,
          tipo: auth.tipo,
          plano: auth.plano,
        })
      }

      return criarProfessor({
        nome: data.nome,
        cidade: data.cidade,
        bairro: data.bairro,
        faixa: data.faixa,
        equipe: data.equipe,
        anosExperiencia: data.anosExperiencia,
        valorPretendido: data.valorPretendido,
        bio: data.bio,
        especialidades: data.especialidades,
        disponibilidade: data.disponibilidade,
      })
    },
    onSuccess: () => navigate('/app'),
    onError: (error) => {
      setServerError(
        error instanceof ApiError ? error.message : 'Não foi possível concluir o cadastro. Tente novamente.',
      )
    },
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
    <div>
      {/* Spec section C: stepper stays sticky above the split form/preview layout instead of just
          living at the top of a single full-screen step like the mobile wizard. */}
      <div className="mb-6 lg:sticky lg:top-0 lg:z-10 lg:bg-bg lg:pb-4">
        <div className="mb-2 flex items-center gap-2">
          <Badge tone="professor">Cadastro de Professor</Badge>
        </div>
        <WizardSteps steps={STEP_LABELS} current={step} accent="professor" />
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
            <Input label="Nome completo" error={errors.nome?.message} {...register('nome')} />
            <Input label="Cidade" error={errors.cidade?.message} {...register('cidade')} />
            <Input label="Bairro" error={errors.bairro?.message} {...register('bairro')} />
            <Select
              label="Faixa"
              options={FAIXA_OPTIONS}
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
                <ChipMultiSelect
                  label="Disponibilidade"
                  options={DISPONIBILIDADE_OPTIONS}
                  value={field.value ?? []}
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
                <p className="text-xs text-text-faint">
                  Os arquivos ficam apenas neste dispositivo — o Tatame Connect ainda não tem upload de
                  certificados no servidor.
                </p>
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
            <ReviewRow label="E-mail" value={values.email} />
            <ReviewRow label="Nome" value={values.nome} />
            <ReviewRow label="Cidade / Bairro" value={`${values.cidade} / ${values.bairro || '—'}`} />
            <ReviewRow label="Faixa" value={FAIXA_LABELS[values.faixa]} />
            <ReviewRow label="Equipe" value={values.equipe || '—'} />
            <ReviewRow label="Anos de experiência" value={String(values.anosExperiencia)} />
            <ReviewRow label="Valor pretendido" value={`R$ ${values.valorPretendido}/mês`} />
            <ReviewRow label="Bio" value={values.bio || '—'} />
            <ReviewRow
              label="Especialidades"
              value={values.especialidades.join(', ') || '—'}
            />
            <ReviewRow
              label="Disponibilidade"
              value={values.disponibilidade?.length ? `${values.disponibilidade.length} período(s) selecionado(s)` : '—'}
            />
            <ReviewRow
              label="Certificados"
              value={values.certificados?.length ? `${values.certificados.length} arquivo(s)` : 'Nenhum'}
            />
          </div>
        )}

        {serverError && (
          <p className="rounded-lg border border-professor/30 bg-professor/10 px-3 py-2 text-sm text-professor">
            {serverError}
          </p>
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

        <div className="order-1 lg:order-2">
          <LivePreviewCard title="Prévia do seu perfil" accent="professor">
            <ProfessorProfilePreview
              nome={values.nome}
              faixa={values.faixa}
              cidade={values.cidade}
              bairro={values.bairro}
              equipe={values.equipe}
              bio={values.bio}
              especialidades={values.especialidades}
              valorPretendido={values.valorPretendido}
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
