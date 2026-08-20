import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Button, Card, Input } from '@/components/ui'
import { login } from '@/api/auth'
import { ApiError } from '@/api/client'
import { useAuthStore } from '@/store/authStore'

const loginSchema = z.object({
  email: z.string().email('Informe um e-mail válido'),
  password: z.string().min(6, 'A senha deve ter ao menos 6 caracteres'),
})

type LoginData = z.infer<typeof loginSchema>

export function LoginPage() {
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginData>({ resolver: zodResolver(loginSchema) })

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data, variables) => {
      setSession(data.token, {
        id: data.userId,
        email: variables.email,
        tipo: data.tipo,
        plano: data.plano,
      })
      navigate('/app')
    },
    onError: (error) => {
      setServerError(
        error instanceof ApiError ? error.message : 'Não foi possível entrar. Tente novamente.',
      )
    },
  })

  return (
    <Card className="mx-auto max-w-xl p-6 sm:p-8">
      <h1 className="mb-1 text-xl font-bold">Entrar</h1>
      <p className="mb-6 text-sm text-text-muted">Acesse sua conta Tatame Connect.</p>

      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((data) => {
          setServerError(null)
          mutation.mutate(data)
        })}
      >
        <Input
          label="E-mail"
          type="email"
          placeholder="voce@email.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Senha"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />

        {serverError && (
          <p className="rounded-lg border border-professor/30 bg-professor/10 px-3 py-2 text-sm text-professor">
            {serverError}
          </p>
        )}

        <Button type="submit" context="professor" fullWidth isLoading={mutation.isPending}>
          Entrar
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-muted">
        Ainda não tem conta?{' '}
        <Link to="/cadastro" className="font-semibold text-professor">
          Criar conta
        </Link>
      </p>
    </Card>
  )
}
