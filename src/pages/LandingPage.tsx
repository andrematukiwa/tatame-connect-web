import { Link } from 'react-router-dom'
import { Logo } from '@/components/Logo'
import { Button, Card } from '@/components/ui'
import { BriefcaseIcon, MessageIcon, SearchIcon } from '@/components/icons'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6">
        <Logo />
        <nav className="flex items-center gap-3">
          <Link to="/entrar">
            <Button variant="primary" context="professor">
              Entrar
            </Button>
          </Link>
          <Link to="/cadastro">
            <Button variant="outline" context="professor">
              Criar conta
            </Button>
          </Link>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col items-center px-4 pb-24 pt-12 text-center sm:pt-20">
        <span className="mb-4 inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-muted">
          O marketplace do jiu-jitsu
        </span>
        <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
          Conectando professores de jiu-jitsu e{' '}
          <span className="text-professor">academias</span> perto de você
        </h1>
        <p className="mt-5 max-w-xl text-base text-text-muted sm:text-lg">
          Professores publicam currículo e buscam vagas. Academias publicam vagas e buscam
          professores. Tudo em um só lugar, com mensagens diretas e sem intermediários.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/entrar">
            <Button variant="primary" context="professor" className="w-full sm:w-auto">
              Entrar
            </Button>
          </Link>
          <Link to="/cadastro">
            <Button variant="outline" context="professor" className="w-full sm:w-auto">
              Criar conta
            </Button>
          </Link>
        </div>

        <div className="mt-20 grid w-full gap-4 text-left sm:grid-cols-3">
          <Card>
            <SearchIcon className="mb-3 h-6 w-6 text-professor" />
            <h3 className="mb-1 font-semibold">Busca por perfil</h3>
            <p className="text-sm text-text-muted">
              Filtre por cidade, faixa, especialidade e valor pretendido ou oferecido.
            </p>
          </Card>
          <Card>
            <BriefcaseIcon className="mb-3 h-6 w-6 text-academia" />
            <h3 className="mb-1 font-semibold">Vagas e currículos</h3>
            <p className="text-sm text-text-muted">
              Academias publicam vagas, professores publicam currículo com certificados.
            </p>
          </Card>
          <Card>
            <MessageIcon className="mb-3 h-6 w-6 text-info" />
            <h3 className="mb-1 font-semibold">Mensagens diretas</h3>
            <p className="text-sm text-text-muted">
              Combine tudo direto pelo chat in-app, sem sair da plataforma.
            </p>
          </Card>
        </div>
      </main>
    </div>
  )
}
