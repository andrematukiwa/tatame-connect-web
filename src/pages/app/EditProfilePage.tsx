import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Card, Input, Select, Textarea, ErrorState, LoadingState } from '@/components/ui'
import { ChipMultiSelect } from '@/components/form/ChipMultiSelect'
import { FormSection } from '@/components/form/FormSection'
import { LivePreviewCard } from '@/components/form/LivePreviewCard'
import { AcademiaProfilePreview, ProfessorProfilePreview } from '@/components/form/previewContents'
import { getMeuPerfilProfessor, atualizarProfessor } from '@/api/professor'
import { getMeuPerfilAcademia, atualizarAcademia } from '@/api/academia'
import { useAuthStore } from '@/store/authStore'
import { DISPONIBILIDADE_OPTIONS, ESPECIALIDADE_OPTIONS, ESTRUTURA_OPTIONS, FAIXA_OPTIONS, TIPO_ESPACO_OPTIONS } from '@/lib/enums'
import { professorProfileSchema, type ProfessorProfileFormData } from '@/schemas/professorWizard'
import { academiaProfileSchema, type AcademiaProfileFormData } from '@/schemas/academiaWizard'

export function EditProfilePage() {
  const usuario = useAuthStore((state) => state.usuario)

  if (usuario?.tipo === 'ACADEMIA') {
    return <EditAcademiaProfile />
  }
  return <EditProfessorProfile />
}

function EditProfessorProfile() {
  const queryClient = useQueryClient()
  const perfilQuery = useQuery({ queryKey: ['meu-perfil-professor'], queryFn: getMeuPerfilProfessor })

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ProfessorProfileFormData>({ resolver: zodResolver(professorProfileSchema) })

  useEffect(() => {
    if (perfilQuery.data) {
      reset({
        nome: perfilQuery.data.nome,
        cidade: perfilQuery.data.cidade,
        bairro: perfilQuery.data.bairro,
        faixa: perfilQuery.data.faixa,
        equipe: perfilQuery.data.equipe,
        anosExperiencia: perfilQuery.data.anosExperiencia,
        valorPretendido: perfilQuery.data.valorPretendido,
        bio: perfilQuery.data.bio,
        especialidades: perfilQuery.data.especialidades,
        disponibilidade: perfilQuery.data.disponibilidade ?? [],
      })
    }
  }, [perfilQuery.data, reset])

  const mutation = useMutation({
    mutationFn: (data: ProfessorProfileFormData) => atualizarProfessor(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['meu-perfil-professor'] }),
  })

  const values = watch()

  if (perfilQuery.isLoading) return <LoadingState />
  if (perfilQuery.isError || !perfilQuery.data) {
    return <ErrorState message="Não foi possível carregar seu perfil." />
  }

  return (
    <div>
      {/* Spec section E: sticky "Salvar" in the top-right corner, always visible — not just at the
          bottom of a long form like the mobile screen. */}
      <div className="mb-6 flex items-center justify-between gap-4 lg:sticky lg:top-0 lg:z-10 lg:bg-bg lg:pb-4">
        <h1 className="text-xl font-bold">Editar perfil de professor</h1>
        <Button type="submit" form="edit-professor-form" context="professor" isLoading={mutation.isPending}>
          Salvar
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr] lg:items-start">
        <Card className="order-2 p-6 sm:p-8 lg:order-1">
          <form
            id="edit-professor-form"
            className="flex flex-col gap-6"
            onSubmit={handleSubmit((data) => mutation.mutate(data))}
          >
            <FormSection title="Identidade">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Nome completo" error={errors.nome?.message} {...register('nome')} />
                <Select
                  label="Faixa"
                  options={FAIXA_OPTIONS}
                  error={errors.faixa?.message}
                  {...register('faixa')}
                />
                <Input label="Cidade" error={errors.cidade?.message} {...register('cidade')} />
                <Input label="Bairro" error={errors.bairro?.message} {...register('bairro')} />
              </div>
            </FormSection>

            <FormSection title="Experiência">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Equipe" error={errors.equipe?.message} {...register('equipe')} />
                <Input
                  label="Anos de experiência"
                  type="number"
                  error={errors.anosExperiencia?.message}
                  {...register('anosExperiencia')}
                />
                <Input
                  label="Valor pretendido (R$/mês)"
                  type="number"
                  error={errors.valorPretendido?.message}
                  {...register('valorPretendido')}
                />
              </div>
              <Textarea label="Bio" error={errors.bio?.message} {...register('bio')} />
            </FormSection>

            <FormSection title="Especialidades e disponibilidade">
              <Controller
                control={control}
                name="especialidades"
                render={({ field }) => (
                  <ChipMultiSelect
                    label="Especialidades"
                    options={ESPECIALIDADE_OPTIONS}
                    value={field.value ?? []}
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
            </FormSection>
          </form>
        </Card>

        <div className="order-1 lg:order-2">
          <LivePreviewCard title="Como aparece publicamente" accent="professor">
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

function EditAcademiaProfile() {
  const queryClient = useQueryClient()
  const perfilQuery = useQuery({ queryKey: ['meu-perfil-academia'], queryFn: getMeuPerfilAcademia })

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<AcademiaProfileFormData>({ resolver: zodResolver(academiaProfileSchema) })

  useEffect(() => {
    if (perfilQuery.data) {
      reset({
        nome: perfilQuery.data.nome,
        responsavel: perfilQuery.data.responsavel,
        tipoEspaco: perfilQuery.data.tipoEspaco,
        enderecoAproximado: perfilQuery.data.enderecoAproximado,
        cidade: perfilQuery.data.cidade,
        bairro: perfilQuery.data.bairro,
        estrutura: perfilQuery.data.estrutura ?? [],
      })
    }
  }, [perfilQuery.data, reset])

  const mutation = useMutation({
    mutationFn: (data: AcademiaProfileFormData) => atualizarAcademia(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['meu-perfil-academia'] }),
  })

  const values = watch()

  if (perfilQuery.isLoading) return <LoadingState />
  if (perfilQuery.isError || !perfilQuery.data) {
    return <ErrorState message="Não foi possível carregar seu perfil." />
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4 lg:sticky lg:top-0 lg:z-10 lg:bg-bg lg:pb-4">
        <h1 className="text-xl font-bold">Editar perfil de academia</h1>
        <Button type="submit" form="edit-academia-form" context="academia" isLoading={mutation.isPending}>
          Salvar
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr] lg:items-start">
        <Card className="order-2 p-6 sm:p-8 lg:order-1">
          <form
            id="edit-academia-form"
            className="flex flex-col gap-6"
            onSubmit={handleSubmit((data) => mutation.mutate(data))}
          >
            <FormSection title="Identidade">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Nome da academia" error={errors.nome?.message} {...register('nome')} />
                <Input label="Responsável" error={errors.responsavel?.message} {...register('responsavel')} />
                <Select
                  label="Tipo de espaço"
                  options={TIPO_ESPACO_OPTIONS}
                  error={errors.tipoEspaco?.message}
                  {...register('tipoEspaco')}
                />
                <Input
                  label="Endereço aproximado"
                  error={errors.enderecoAproximado?.message}
                  {...register('enderecoAproximado')}
                />
                <Input label="Cidade" error={errors.cidade?.message} {...register('cidade')} />
                <Input label="Bairro" error={errors.bairro?.message} {...register('bairro')} />
              </div>
            </FormSection>

            <FormSection title="Estrutura">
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
            </FormSection>
          </form>
        </Card>

        <div className="order-1 lg:order-2">
          <LivePreviewCard title="Como aparece publicamente" accent="academia">
            <AcademiaProfilePreview
              nome={values.nome}
              tipoEspaco={values.tipoEspaco}
              cidade={values.cidade}
              bairro={values.bairro}
              estrutura={values.estrutura}
            />
          </LivePreviewCard>
        </div>
      </div>
    </div>
  )
}
