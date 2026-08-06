import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-4 text-center text-text">
      <h1 className="text-3xl font-bold">Página não encontrada</h1>
      <p className="text-sm text-text-muted">A página que você procura não existe ou foi movida.</p>
      <Link to="/">
        <Button context="professor">Voltar para o início</Button>
      </Link>
    </div>
  )
}
