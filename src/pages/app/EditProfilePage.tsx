import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button, Card, Input, Select, Textarea, ErrorState, LoadingState } from '@/components/ui'
import { ChipMultiSelect } from '@/components/form/ChipMultiSelect'
import { AvailabilityGrid } from '@/components/form/AvailabilityGrid'
import { getMeuPerfilProfessor, atualizarProfessor } from '@/api/professor'
import { getMeuPerfilAcademia, atualizarAcademia } from '@/api/academia'
import { useAuthStore } from '@/store/authStore'
import {
  FAIXA_OPTIONS,
  ESPECIALIDADE_OPTIONS,
  professorStep1Schema,
  professorStep2Schema,
} from '@/schemas/professorWizard'
import { academiaStep1Schema, academiaStep2Schema, ESTRUTURA_OPTIONS } from '@/schemas/academiaWizard'
import { z } from 'zod'

const professorEditSchema = professorStep1Schema.merge(professorStep2Schema)
type ProfessorEditData = z.infer<typeof professorEditSchema>

const academiaEditSchema = academiaStep1Schema.merge(academiaStep2Schema)
type AcademiaEditData = z.infer<typeof academiaEditSchema>

const FAIXA_LABELS: Record<(typeof FAIXA_OPTIONS)[number], string> = {
  BRANCA: 'Branca',
  AZUL: 'Azul',
  ROXA: 'Roxa',
  MARROM: 'Marrom',
  PRETA: 'Preta',
  CORAL: 'Coral',
  VERMELHA: 'Vermelha',
}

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
  } = useForm<ProfessorEditData>({ resolver: zodResolver(professorEditSchema) })

  useEffect(() => {
    if (perfilQuery.data) {
      reset({
        nome: perfilQuery.data.nome,
        email: perfilQuery.data.email,
        telefone: perfilQuery.data.telefone,
        cidade: perfilQuery.data.cidade,
        bairro: perfilQuery.data.bairro,
        faixa: perfilQuery.data.faixa,
        equipe: perfilQuery.data.equipe,
        anosExperiencia: perfilQuery.data.anosExperiencia,
        valorPretendido: perfilQuery.data.valorPretendido,
        bio: perfilQuery.data.bio,
        especialidades: perfilQuery.data.especialidades,
        disponibilidade: perfilQuery.data.disponibilidade,
      })
    }
  }, [perfilQuery.data, reset])

  const mutation = useMutation({
    mutationFn: (data: ProfessorEditData) => atualizarProfessor(perfilQuery.data!.id, data),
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
            <AvailabilityGrid
              label="Disponibilidade"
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
  } = useForm<AcademiaEditData>({ resolver: zodResolver(academiaEditSchema) })

  useEffect(() => {
    if (perfilQuery.data) {
      reset({
        nomeFantasia: perfilQuery.data.nomeFantasia,
        email: perfilQuery.data.email,
        telefone: perfilQuery.data.telefone,
        cidade: perfilQuery.data.cidade,
        bairro: perfilQuery.data.bairro,
        estrutura: perfilQuery.data.estrutura,
        horarios: perfilQuery.data.horarios,
      })
    }
  }, [perfilQuery.data, reset])

  const mutation = useMutation({
    mutationFn: (data: AcademiaEditData) => atualizarAcademia(perfilQuery.data!.id, data),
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
        <Controller
          control={control}
          name="horarios"
          render={({ field }) => (
            <AvailabilityGrid
              label="Horários de funcionamento"
              value={field.value ?? []}
              onChange={field.onChange}
              error={errors.horarios?.message}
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
