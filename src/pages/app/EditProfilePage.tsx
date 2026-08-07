import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Card, Input, Select, Textarea, ErrorState, LoadingState } from '@/components/ui'
import { ChipMultiSelect } from '@/components/form/ChipMultiSelect'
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

  if (perfilQuery.isLoading) return <LoadingState />
  if (perfilQuery.isError || !perfilQuery.data) {
    return <ErrorState message="Não foi possível carregar seu perfil." />
  }

  return (
    <Card className="mx-auto max-w-2xl p-6 sm:p-8">
      <h1 className="mb-6 text-xl font-bold">Editar perfil de professor</h1>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <div className="grid gap-4 sm:grid-cols-2">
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

        <Button type="submit" context="professor" isLoading={mutation.isPending} fullWidth>
          Salvar alterações
        </Button>
      </form>
    </Card>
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

  if (perfilQuery.isLoading) return <LoadingState />
  if (perfilQuery.isError || !perfilQuery.data) {
    return <ErrorState message="Não foi possível carregar seu perfil." />
  }

  return (
    <Card className="mx-auto max-w-2xl p-6 sm:p-8">
      <h1 className="mb-6 text-xl font-bold">Editar perfil de academia</h1>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit((data) => mutation.mutate(data))}>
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

        <Button type="submit" context="academia" isLoading={mutation.isPending} fullWidth>
          Salvar alterações
        </Button>
      </form>
    </Card>
  )
}
