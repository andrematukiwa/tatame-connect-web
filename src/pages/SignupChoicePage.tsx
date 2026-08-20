import { Link } from 'react-router-dom'
import { Card } from '@/components/ui'

export function SignupChoicePage() {
  return (
    <div className="mx-auto max-w-[920px]">
      <h1 className="mb-1 text-center text-xl font-bold">Quem é você?</h1>
      <p className="mb-8 text-center text-sm text-text-muted">
        Escolha o tipo de perfil da sua conta. Não é possível alternar entre os dois depois.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link to="/cadastro/professor">
          <Card
            interactive
            accent="professor"
            className="flex h-full flex-col items-center gap-3 border-2 p-6 text-center"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-professor/15 text-2xl">
              🥋
            </span>
            <h2 className="text-lg font-bold text-professor">Sou Professor</h2>
            <p className="text-sm text-text-muted">
              Publique seu currículo — faixa, equipe, especialidades e disponibilidade — e
              encontre academias com vagas abertas.
            </p>
          </Card>
        </Link>

        <Link to="/cadastro/academia">
          <Card
            interactive
            accent="academia"
            className="flex h-full flex-col items-center gap-3 border-2 p-6 text-center"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-academia/15 text-2xl">
              🏫
            </span>
            <h2 className="text-lg font-bold text-academia">Sou Academia</h2>
            <p className="text-sm text-text-muted">
              Publique vagas — faixa mínima, especialidades e valor oferecido — e encontre
              professores qualificados perto de você.
            </p>
          </Card>
        </Link>
      </div>

      <p className="mt-8 text-center text-sm text-text-muted">
        Já tem conta?{' '}
        <Link to="/entrar" className="font-semibold text-professor">
          Entrar
        </Link>
      </p>
    </div>
  )
}
